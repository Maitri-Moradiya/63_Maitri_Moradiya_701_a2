const express = require('express');
const path = require('path');
const multer = require('multer');
const { body, validationResult } = require('express-validator');
const fs = require('fs');

const app = express();
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


const profileDir = path.join(__dirname, 'uploads/profile');
const otherDir = path.join(__dirname, 'uploads/others');
[profileDir, otherDir].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});


const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    if (file.fieldname === 'profilePic') cb(null, 'uploads/profile');
    else cb(null, 'uploads/others');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage });

app.get('/', (req, res) => {
  res.render('form', { errors: {}, data: {} });
});

app.post(
  '/submit',
  upload.fields([
    { name: 'profilePic', maxCount: 1 },
    { name: 'otherPics', maxCount: 5 },
  ]),
  [
    body('username').notEmpty().withMessage('Username is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 5 }).withMessage('Password must be at least 5 chars'),
    body('confirmPassword').custom((value, { req }) => {
      if (value !== req.body.password) throw new Error('Passwords do not match');
      return true;
    }),
    body('gender').notEmpty().withMessage('Gender is required'),
    body('hobbies').notEmpty().withMessage('At least one hobby must be selected')
  ],
  (req, res) => {
    const errors = validationResult(req);
    let data = req.body;


    if (!req.files || !req.files.profilePic) {
      errors.errors.push({ param: 'profilePic', msg: 'Profile picture is required' });
    }

    if (!errors.isEmpty()) {
      return res.render('form', {
        errors: errors.mapped(),
        data,
      });
    }

    const profilePic = '/uploads/profile/' + req.files.profilePic[0].filename;
    const otherPics = req.files.otherPics
      ? req.files.otherPics.map(file => '/uploads/others/' + file.filename)
      : [];

    const finalData = {
      username: req.body.username,
      email: req.body.email,
      gender: req.body.gender,
      hobbies: Array.isArray(req.body.hobbies) ? req.body.hobbies : [req.body.hobbies],
      profilePic,
      otherPics,
    };

    res.render('table', { data: finalData });
  }
);

app.get('/download/:type/:filename', (req, res) => {
  const { type, filename } = req.params;
  const folder = type === 'profile' ? 'profile' : 'others';
  const filePath = path.join(__dirname, 'uploads', folder, filename);
  res.download(filePath);
});

app.listen(3000, () => console.log('Server started on http://localhost:3000'));
