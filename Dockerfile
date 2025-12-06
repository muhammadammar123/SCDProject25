# Use official Node.js LTS version
FROM node:18

# Set working directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm install --production

# Copy all project files
COPY . .

# Expose port (default for your app)
EXPOSE 3000

# Set environment variables (you can override in docker run)
ENV PORT=3000
ENV MONGO_URI=mongodb://mongo:27017/nodevault

# Start the app
CMD ["node", "main.js"]

