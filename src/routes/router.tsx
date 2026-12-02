import { createBrowserRouter } from 'react-router-dom';
import App from '../App';
import { HomePage } from '../pages/Home/HomePage';
import { StoryPage } from '../pages/Story/StoryPage';
import { DayPage } from '../pages/Day/DayPage';
import { StreamPage } from '../pages/Stream/StreamPage';
import { GalleryPage } from '../pages/Gallery/GalleryPage';
import { UploadPage } from '../pages/Upload/UploadPage';
import { PixPage } from '../pages/Pix/PixPage';
import { NotFoundPage } from '../pages/NotFound/NotFoundPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'nossa-historia', element: <StoryPage /> },
      { path: 'o-grande-dia', element: <DayPage /> },
      { path: 'transmissao', element: <StreamPage /> },
      { path: 'galeria', element: <GalleryPage /> },
      { path: 'upload', element: <UploadPage /> },
      { path: 'pix', element: <PixPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
