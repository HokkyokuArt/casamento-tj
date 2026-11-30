/**
 * Setup.gs — funções para executar MANUALMENTE no editor do Apps Script.
 * Selecione a função no menu suspenso da barra superior e clique em "Executar".
 * Os resultados aparecem no "Registro de execução".
 *
 *   checkSetup()              → verifica configuração e autoriza o acesso ao Drive
 *   runSelfTest()             → faz um envio real de teste (1 pixel) e o remove em seguida
 *   shareManuallyAddedFiles() → publica na galeria fotos colocadas manualmente na pasta
 */

function checkSetup() {
  const settings = requireSettings_();
  const folder = DriveApp.getFolderById(settings.folderId);

  console.log('✔ Pasta encontrada: "' + folder.getName() + '"');
  console.log('  Dono da pasta: ' + folder.getOwner().getEmail());
  console.log(
    '  Compartilhamento da pasta: ' + folder.getSharingAccess() +
      (folder.getSharingAccess() === DriveApp.Access.PRIVATE
        ? ' (correto: a pasta deve continuar privada)'
        : ' ⚠ recomendado deixar a pasta PRIVADA; só os arquivos individuais ficam públicos'),
  );
  console.log('  Envios habilitados: ' + settings.uploadsEnabled);
  console.log('  Tamanho máximo por arquivo: ' + Math.round(settings.maxFileSizeBytes / 1048576) + ' MB');
  console.log('  Limite de envios por hora: ' + settings.maxUploadsPerHour);

  const limit = DriveApp.getStorageLimit();
  const used = DriveApp.getStorageUsed();
  if (limit > 0) {
    console.log(
      '  Armazenamento: ' + (used / 1073741824).toFixed(2) + ' GB usados de ' +
        (limit / 1073741824).toFixed(2) + ' GB',
    );
  }

  // Testa a Drive API REST (a mesma usada pelos envios).
  const page = listFolderMedia_(settings.folderId, 1, '');
  console.log('✔ Drive API acessível. Mídias na primeira página: ' + (page.files || []).length);
  console.log('Tudo certo! Próximo passo: execute runSelfTest().');
}

function runSelfTest() {
  // PNG de 1×1 pixel
  const pngBase64 =
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  const bytes = Utilities.base64Decode(pngBase64);

  const started = startUpload_({
    authorName: 'Teste Automático',
    fileName: 'teste.png',
    mimeType: 'image/png',
    size: bytes.length,
  });
  console.log('✔ Sessão criada: ' + started.fileName);

  const result = uploadChunk_({ uploadId: started.uploadId, offset: 0, data: pngBase64 });
  if (result.status !== 'COMPLETE') throw new Error('Envio não concluiu: ' + JSON.stringify(result));
  console.log('✔ Arquivo salvo no Drive. ID: ' + result.media.id);

  const status = getUploadStatus_({ uploadId: started.uploadId });
  if (status.status !== 'COMPLETE') throw new Error('Status inconsistente: ' + JSON.stringify(status));
  console.log('✔ Consulta de status idempotente OK');

  const file = DriveApp.getFileById(result.media.id);
  console.log('✔ Compartilhamento do arquivo: ' + file.getSharingAccess() + ' / ' + file.getSharingPermission());

  const list = listMedia_({ pageSize: 10 });
  const found = list.items.filter(function (item) {
    return item.id === result.media.id;
  })[0];
  if (!found) throw new Error('O arquivo de teste não apareceu na listagem.');
  console.log('✔ Arquivo aparece na listagem da galeria (autor: ' + found.authorName + ')');

  // Remoção: um código errado precisa ser recusado; o código certo remove.
  let refused = false;
  try {
    deleteMedia_({ fileId: result.media.id, deleteToken: generateDeleteToken_() });
  } catch (err) {
    refused = err instanceof AppError && err.code === 'DELETE_FORBIDDEN';
  }
  if (!refused) throw new Error('A remoção com código errado deveria ter sido recusada.');
  console.log('✔ Remoção com código errado recusada');

  deleteMedia_({ fileId: result.media.id, deleteToken: started.deleteToken });
  if (!DriveApp.getFileById(result.media.id).isTrashed()) throw new Error('O arquivo não foi para a lixeira.');
  console.log('✔ Remoção pelo próprio código OK — arquivo de teste está na lixeira. Autoteste concluído com sucesso!');
}

function shareManuallyAddedFiles() {
  const settings = requireSettings_();
  const files = DriveApp.getFolderById(settings.folderId).getFiles();
  let shared = 0;

  while (files.hasNext()) {
    const file = files.next();
    const mimeType = file.getMimeType();
    if (mimeType.indexOf('image/') !== 0 && mimeType.indexOf('video/') !== 0) continue;
    if (file.getSharingAccess() === DriveApp.Access.ANYONE_WITH_LINK) continue;
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    shared++;
  }

  invalidateGalleryCache_();
  console.log('✔ ' + shared + ' arquivo(s) passaram a aparecer na galeria.');
}
