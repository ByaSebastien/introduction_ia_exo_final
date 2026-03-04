// product.controller.ts
import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { GenerateProductDto } from './dto/generate-product.dto';
import { ProductService } from './dto/product.service';

/**
 * Controller for managing product-related operations, primarily content generation.
 */
@ApiTags('Product')
@Controller('api/product')
export class ProductController {
  constructor(private readonly productService: ProductService) { }

  /**
   * Generates marketing content (text, image, audio) for a given product.
   * @param generateProductDto - The DTO containing product information for content generation.
   * @returns An object containing the generated description, image URL, and audio URL.
   */
  @Post('generate')
  @ApiOperation({ summary: 'Génère texte, image et audio pour un produit' })
  @ApiResponse({
    status: 200,
    description: 'Contenus générés avec succès',
    schema: {
      example: {
        description: 'Description marketing générée par l’IA',
        imageUrl: '/public/images/uuid.png',
        audioUrl: '/public/audio/uuid.mp3',
      },
    },
  })
  async generate(@Body() dto: GenerateProductDto) {
    return this.productService.generateProduct(
      dto.productName,
      dto.tone,
      dto.language,
    );
  }
}
