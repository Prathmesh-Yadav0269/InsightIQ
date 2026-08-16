import multer from 'multer';
import path from 'path';

// Configure disk storage keys and paths
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const cleanName = file.originalname.replace(/[^a-zA-Z0-9.]/g, '_');
    cb(null, `${Date.now()}-${cleanName}`);
  }
});

// Extension and MIME verification
const fileFilter = (req, file, cb) => {
  const allowedExtensions = ['.csv', '.xlsx', '.xls'];
  const ext = path.extname(file.originalname).toLowerCase();
  
  if (allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Unsupported file format. Only CSV and Excel (.xlsx, .xls) files are allowed.'));
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB limit
  fileFilter
}).single('file');

// Wrapper middleware to intercept and format Multer errors
export const handleUpload = (req, res, next) => {
  upload(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          res.status(400);
          return next(new Error('File size limit exceeded. Maximum file size allowed is 10MB.'));
        }
        res.status(400);
        return next(new Error(`File upload error: ${err.message}`));
      }
      res.status(400);
      return next(err);
    }
    next();
  });
};
