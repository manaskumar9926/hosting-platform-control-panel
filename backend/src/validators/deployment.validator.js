import { ApiError } from '../utils/ApiError.js';

export const validateDeployment = (req, res, next) => {
  let { clientName, domain, image } = req.body;

  const errors = [];

  if (!clientName || clientName.trim() === '') {
    errors.push('clientName is required');
  } else {
    req.body.clientName = clientName.trim();
  }

  if (!domain || domain.trim() === '') {
    errors.push('domain is required');
  } else {
    req.body.domain = domain.trim();
    // Basic domain validation
    const domainRegex = /^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,}$/;
    if (!domainRegex.test(req.body.domain)) {
      errors.push('Invalid domain format');
    }
  }

  if (!image || image.trim() === '') {
    errors.push('image is required');
  } else {
    const sanitizedImage = image.trim();
    req.body.image = sanitizedImage;

    // Do not allow "Image:" prefix
    if (sanitizedImage.toLowerCase().startsWith('image:')) {
      errors.push('Image string must not contain the label prefix "Image:"');
    } else {
      // Match Docker image format (e.g. repo/image:tag)
      const imageRegex = /^(?:(?=[^:\s]{1,253})(?:[a-z0-9]+(?:[._-][a-z0-9]+)*\/)*[a-z0-9]+(?:[._-][a-z0-9]+)*)(?::[a-z0-9]+(?:[._-][a-z0-9]+)*)?$/i;
      
      if (!imageRegex.test(sanitizedImage)) {
        errors.push('Invalid Docker image name format. Example of valid names: "nginx:alpine", "redis", "node:18-alpine"');
      }
    }
  }

  if (errors.length > 0) {
    throw new ApiError(400, 'Validation failed', errors);
  }

  next();
};
