FROM node:18-alpine

WORKDIR /app

# Copy package dependencies definitions
COPY package.json ./

# Install npm dependencies
RUN npm install

# Copy all source files
COPY . .

# Expose Next.js default server port
EXPOSE 3000

# Set environment
ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

# Launch dev server (or production build depending on environment)
CMD ["npm", "run", "dev"]
