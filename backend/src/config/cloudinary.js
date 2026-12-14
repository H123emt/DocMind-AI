const { v2: cloudinary } = require('cloudinary');

const isCloudinaryConfigured = () => {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
};

const configureCloudinary = () => {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
};

const uploadDocumentToCloudinary = async (filePath, originalName) => {
  if (!isCloudinaryConfigured()) return null;
  configureCloudinary();

  const result = await cloudinary.uploader.upload(filePath, {
    folder: 'dockmind_ai/documents',
    resource_type: 'raw',
    use_filename: true,
    unique_filename: true,
    filename_override: originalName,
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
  };
};

const deleteDocumentFromCloudinary = async (publicId) => {
  if (!publicId || !isCloudinaryConfigured()) return;
  configureCloudinary();
  await cloudinary.uploader.destroy(publicId, { resource_type: 'raw' }).catch(() => {});
};

module.exports = {
  isCloudinaryConfigured,
  uploadDocumentToCloudinary,
  deleteDocumentFromCloudinary,
};
