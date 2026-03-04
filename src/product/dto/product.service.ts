// product.service.ts
import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { ConfigService } from '@nestjs/config';
import { v4 as uuid } from 'uuid';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Service for generating product descriptions, images, and audio using OpenAI APIs.
 */
@Injectable()
export class ProductService {
  private apiKey: string;
  private publicDir: string;
  private imagesDir: string;
  private audioDir: string;

  constructor(private configService: ConfigService) {
    this.apiKey = this.configService.get<string>('OPENAI_API_KEY')!;

    this.publicDir = path.resolve('public');
    this.imagesDir = path.join(this.publicDir, 'images');
    this.audioDir = path.join(this.publicDir, 'audio');

    [this.imagesDir, this.audioDir].forEach((dir) => {
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    });
  }

  private get headers() {
    return {
      Authorization: `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
    };
  }

  /**
   * Generates a product description using OpenAI's GPT-4 model.
   * @param productName - The name of the product.
   * @param tone - The desired tone for the description (default: 'professionnel').
   * @param language - The language for the description (default: 'fr').
   * @returns A marketing description for the product.
   */
  async generateDescription(
    productName: string,
    tone = 'professionnel',
    language = 'fr',
  ): Promise<string> {
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: `Tu es un expert marketing. Rédige une description courte en ${language} avec un ton ${tone}.`,
          },
          { role: 'user', content: productName },
        ],
        temperature: 0.7,
        max_tokens: 150,
      },
      { headers: this.headers },
    );

    return response.data.choices[0].message.content;
  }

  /**
   * Generates an image for a product using OpenAI's DALL-E 3 model.
   * @param description - The description of the product to use for image generation.
   * @returns The URL of the generated image.
   */
  async generateImage(description: string): Promise<string> {
    const response = await axios.post(
      'https://api.openai.com/v1/images/generations',
      {
        model: 'dall-e-3',
        prompt: `Illustration marketing réaliste : ${description}`,
        size: '1024x1024',
      },
      { headers: this.headers },
    );

    const imageUrl = response.data.data[0].url;
    const image = await axios.get(imageUrl, { responseType: 'arraybuffer' });

    const filename = `${uuid()}.png`;
    const filePath = path.join(this.imagesDir, filename);
    fs.writeFileSync(filePath, image.data);

    return `/public/images/${filename}`;
  }

  /**
   * Generates audio from a product description using OpenAI's TTS-1 model.
   * @param description - The text description to convert to audio.
   * @returns The URL of the generated audio file.
   */
  async generateAudio(description: string): Promise<string> {
    const response = await axios.post(
      'https://api.openai.com/v1/audio/speech',
      {
        model: 'tts-1',
        voice: 'nova',
        input: description,
      },
      {
        headers: { Authorization: `Bearer ${this.apiKey}` },
        responseType: 'arraybuffer',
      },
    );

    const filename = `${uuid()}.mp3`;
    const filePath = path.join(this.audioDir, filename);
    fs.writeFileSync(filePath, response.data);

    return `/public/audio/${filename}`;
  }

  /**
   * Generates a complete product package including description, image, and audio.
   * @param productName - The name of the product.
   * @param tone - The desired tone for the description.
   * @param language - The language for the content.
   * @returns An object containing the generated description, image URL, and audio URL.
   */
  async generateProduct(
    productName: string,
    tone?: string,
    language?: string,
  ): Promise<{ description: string; imageUrl: string; audioUrl: string }> {
    const description = await this.generateDescription(productName, tone, language);
    const imageUrl = await this.generateImage(description);
    const audioUrl = await this.generateAudio(description);

    return {
      description,
      imageUrl,
      audioUrl,
    };
  }
}
