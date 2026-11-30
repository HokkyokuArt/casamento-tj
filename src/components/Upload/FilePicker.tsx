import { useRef, useState, type DragEvent } from 'react';
import { config } from '../../config';
import { ACCEPTED_FORMATS_LABEL, FILE_INPUT_ACCEPT } from '../../utils/files';
import { formatBytes } from '../../utils/format';
import styles from './Upload.module.css';

interface FilePickerProps {
  onFiles: (files: FileList) => void;
  disabled?: boolean;
  hasFiles: boolean;
}

export function FilePicker({ onFiles, disabled, hasFiles }: FilePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    if (!disabled && event.dataTransfer.files.length) onFiles(event.dataTransfer.files);
  };

  return (
    <div
      className={styles.picker}
      data-dragging={dragging}
      data-disabled={disabled}
      onDragOver={(event) => {
        event.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <input
        ref={inputRef}
        id="file-input"
        className="visually-hidden"
        type="file"
        multiple
        accept={FILE_INPUT_ACCEPT}
        disabled={disabled}
        onChange={(event) => {
          if (event.target.files?.length) onFiles(event.target.files);
          event.target.value = ''; // permite escolher o mesmo arquivo de novo
        }}
      />
      <label htmlFor="file-input" className={styles.pickerLabel}>
        <span className={styles.pickerIcon} aria-hidden="true">
          +
        </span>
        <span className={styles.pickerTitle}>{hasFiles ? 'Adicionar mais' : 'Escolher fotos e vídeos'}</span>
        <span className={styles.pickerHint}>
          Até {config.maxFilesPerUpload} arquivos por envio · até {formatBytes(config.maxFileSizeBytes)} cada
          <br />
          {ACCEPTED_FORMATS_LABEL}
        </span>
      </label>
    </div>
  );
}
