#!/bin/bash
set -euo pipefail
IFS=$'\n\t'

HASH=$(git rev-parse --short HEAD)
BRANCH=$(git rev-parse --abbrev-ref HEAD)
PROJECT_ID=wide-hexagon-233522
REGISTRY_URL=us.gcr.io

function build {
  (
    APP_NAME=$1
    REPO_NAME="dukketta/${APP_NAME}"
    IMAGE_NAME="dukketta/${APP_NAME}:${BRANCH}"
    REGISTRY_IMAGE_NAME=$REGISTRY_URL/$PROJECT_ID/$APP_NAME
    docker build --rm=false -t $IMAGE_NAME .
    docker tag -f $IMAGE_NAME $REGISTRY_IMAGE_NAME:$BRANCH-${HASH}
    docker tag -f $IMAGE_NAME $REGISTRY_IMAGE_NAME:$BRANCH-latest
  )
}

build $1

