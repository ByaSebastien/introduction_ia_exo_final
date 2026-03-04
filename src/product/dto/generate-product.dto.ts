import { ApiProperty } from '@nestjs/swagger';

/**
 * Data Transfer Object (DTO) for generating product content.
 * Defines the structure for requests to generate marketing text, images, and audio for a product.
 */
export class GenerateProductDto {
  /**
   * The name of the product for which to generate content.
   * @example 'SmartBottle Pro'
   */
  @ApiProperty({
    example: 'SmartBottle Pro',
    description: 'Nom du produit',
  })
  productName: string;

  /**
   * The desired tone for the generated marketing content (e.g., 'modern and professional').
   * @example 'moderne et professionnel'
   */
  @ApiProperty({
    example: 'moderne et professionnel',
    required: false,
  })
  tone?: string;

  /**
   * The language for the generated content (e.g., 'fr' for French).
   * @example 'fr'
   */
  @ApiProperty({
    example: 'fr',
    required: false,
  })
  language?: string;
}
