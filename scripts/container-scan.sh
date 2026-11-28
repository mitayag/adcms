#!/usr/bin/env bash
# Scan local ADCMS images with Trivy and generate SPDX SBOMs (no Docker socket mount).
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
TAG="${ADCMS_IMAGE_TAG:-0.1.0-stage1b}"
PREFIX="${ADCMS_IMAGE_PREFIX:-adcms}"
OUT="${SCAN_OUTPUT_DIR:-docs/evidence/stage-1b}"
TRIVY_IMAGE="aquasec/trivy:0.76.2@sha256:8f6bb947dbc528902e11f2f5be52f7b519f6a39d5d148f41166f2040499768fb"
mkdir -p "$OUT/sbom" "$OUT/scans"

for name in web api worker; do
  image="${PREFIX}-${name}:${TAG}"
  tar="$(mktemp "${TMPDIR:-/tmp}/adcms-${name}.XXXXXX")"
  echo "== ${image} =="
  docker save "$image" -o "$tar"
  docker run --rm -v "$tar:/image.tar:ro" -v "$ROOT/$OUT:/out" "$TRIVY_IMAGE" \
    image --input /image.tar --scanners vuln --severity CRITICAL,HIGH \
    --format json --output "/out/scans/${name}-critical-high.json"
  docker run --rm -v "$tar:/image.tar:ro" -v "$ROOT/$OUT:/out" "$TRIVY_IMAGE" \
    image --input /image.tar --format spdx-json --output "/out/sbom/${name}.spdx.json"
  rm -f "$tar"
done
echo "Scan outputs: $OUT/scans and $OUT/sbom"
