#!/usr/bin/env bash
# Build ADCMS application images with reproducible labels and an optional platform.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

PREFIX="${ADCMS_IMAGE_PREFIX:-adcms}"
TAG="${ADCMS_IMAGE_TAG:-0.1.0-stage1b}"
PLATFORM="${DOCKER_PLATFORM:-}"
COMMIT="$(git rev-parse --short HEAD 2>/dev/null || echo unknown)"

args=(--load --build-arg "APP_VERSION=${TAG}" --build-arg "GIT_COMMIT=${COMMIT}")
if [[ -n "$PLATFORM" ]]; then
  args+=(--platform "$PLATFORM")
fi

for name in web api worker; do
  image="${PREFIX}-${name}:${TAG}"
  echo "Building ${image}${PLATFORM:+ for ${PLATFORM}}"
  docker buildx build "${args[@]}" \
    -f "infrastructure/docker/Dockerfile.${name}" \
    -t "$image" \
    .
done

echo "Built images: ${PREFIX}-web:${TAG}, ${PREFIX}-api:${TAG}, ${PREFIX}-worker:${TAG}"
