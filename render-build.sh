#!/usr/bin/env bash
set -e

# Build du backend
cd api
npm install --omit=dev
cd ..

# Build du frontend
cd frontend
npm install --include=dev
npm run build
cd ..
