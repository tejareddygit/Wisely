const checkOrigin = (req, res, next) => {
  const safeMethods = ["GET", "HEAD", "OPTIONS"];

  if (safeMethods.includes(req.method)) {
    return next();
  }

  const origin = req.headers.origin;

  if (origin !== process.env.CLIENT_URL) {
    return res.status(403).json({
      message: "Origin not allowed",
    });
  }

  next();
};

export default checkOrigin;
