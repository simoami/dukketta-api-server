#!/bin/bash
set -euo pipefail
IFS=$'\n\t'

HASH=$(git rev-parse --short HEAD)
BRANCH=$(git rev-parse --abbrev-ref HEAD)
GOOGLE_PROJECT_ID=wide-hexagon-233522
REGISTRY_URL=us.gcr.io

function build {
  (
    APP_NAME=$1
    REPO_NAME="dukketta/${APP_NAME}"
    IMAGE_NAME="dukketta/${APP_NAME}:${BRANCH}"
    REGISTRY_IMAGE_NAME=$REGISTRY_URL/$GOOGLE_PROJECT_ID/$APP_NAME
    docker build \
      --build-arg COMMIT_REF=${CIRCLE_SHA1} \
      --build-arg BUILD_DATE=`date -u +”%Y-%m-%dT%H:%M:%SZ”` \
      --rm=false -t $IMAGE_NAME .
    docker tag $IMAGE_NAME $REGISTRY_IMAGE_NAME:$BRANCH-${HASH}
    docker tag $IMAGE_NAME $REGISTRY_IMAGE_NAME:$BRANCH-latest
    #            gcloud auth print-access-token | docker login -u oauth2accesstoken --password-stdin https://eu.gcr.io
    #            docker push eu.gcr.io/${GOOGLE_PROJECT_ID}/${APP_NAME}:${CIRCLE_SHA1}
  )
}

build $1

