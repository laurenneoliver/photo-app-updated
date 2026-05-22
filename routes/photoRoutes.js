import express from 'express';
import photoController from '../controllers/photoController.js';
import requireLogin from '../middleware/requireLogin.js';

const router = express.Router();

router.get('/photosOfUser/:id', requireLogin, photoController.getPhotosOfUser);
router.post('/photos', requireLogin, photoController.addPhoto);
router.post(
  '/commentsOfPhoto/:photoId',
  requireLogin,
  photoController.addCommentToPhoto,
);
router.post('/photos/:photoId/like', requireLogin, photoController.toggleLike);

export default router;
