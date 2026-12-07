FROM mcr.microsoft.com/devcontainers/javascript-node:1-22-bookworm

USER root
RUN apt-get update \
  && apt-get install --yes --no-install-recommends ffmpeg fluidsynth fluid-soundfont-gm zip unzip \
  && rm -rf /var/lib/apt/lists/*
USER node
WORKDIR /workspaces/Cenizas-del-Umbral
