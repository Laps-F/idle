"""Mostra uma imagem em cinza ou como quem tem daltonismo (Machado, Oliveira e Fernandes, 2009, severidade 1,0).
Uso: python3 ver_como.py entrada.png cinza|deuteranopia|protanopia|tritanopia saida.png"""
import sys

import numpy as np
from PIL import Image

MATRIZ = {
    'protanopia': [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
    'deuteranopia': [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
    'tritanopia': [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
    'cinza': [[0.2126, 0.7152, 0.0722]] * 3,
}


def ver_como(imagem, jeito):
    c = np.asarray(imagem.convert('RGB'), float) / 255
    linear = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    s = np.clip(linear @ np.array(MATRIZ[jeito]).T, 0, 1)
    s = np.where(s <= 0.0031308, s * 12.92, 1.055 * s ** (1 / 2.4) - 0.055)
    return Image.fromarray((s * 255 + 0.5).astype('uint8'))


if __name__ == '__main__':
    ver_como(Image.open(sys.argv[1]), sys.argv[2]).save(sys.argv[3])
