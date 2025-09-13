import multer from 'multer';
import path from 'path';

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Check if the request is for restaurant images
    const isRestaurantImage = req.path.includes('/restaurant');
    const uploadPath = isRestaurantImage ? 'restaurants' : 'uploads';
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // For restaurant images, keep the original filename to match the existing files
    const isRestaurantImage = req.path.includes('/restaurant');
    if (isRestaurantImage) {
      cb(null, file.originalname);
    } else {
      const uniqueSuffix = Date.now();
      cb(null, uniqueSuffix + path.extname(file.originalname));
    }
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Not an image! Please upload an image.'), false);
  }
};

export const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
});
