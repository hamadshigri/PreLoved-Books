import cloudinary from "../config/cloudinary.js";

const uploadToCloudinary = (fileBuffer) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "bookhaven/books",
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }
        resolve(result);
      },
    );

    stream.end(fileBuffer);
  });

export const uploadBookImages = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        message: "Select at least one image to upload.",
      });
    }

    const uploadedImages = await Promise.all(
      req.files.map((file) => uploadToCloudinary(file.buffer)),
    );

    return res.status(200).json({
      message: "Images uploaded successfully.",
      images: uploadedImages.map((image) => image.secure_url),
    });
  } catch (error) {
    console.error("Book image upload error:", error);

    return res.status(500).json({
      message: "Could not upload book images.",
    });
  }
};
