import fs from 'fs';

export const cleanupUploadedFiles = (files: Express.Multer.File[] | undefined): void => {
  if (!files || !Array.isArray(files)) return;
  
  files.forEach((file: Express.Multer.File) => {
    try {
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
    } catch (error) {
      console.warn('Failed to cleanup file:', file.path);
    }
  });
};

export const deleteFileIfExists = (filePath: string): void => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (error) {
    console.warn('Failed to delete file:', filePath);
  }
};