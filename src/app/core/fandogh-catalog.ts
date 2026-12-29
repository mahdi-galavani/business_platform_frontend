/**
 * Compatibility barrel keeping existing imports working while centralizing
 * domain models under `src/app/domain/models` and mock seed data under `src/app/domain/seed`.
 */
export type {
  EditorialArticle,
  FandoghCourse,
  FandoghProduct,
  TestimonialItem
} from '../domain/models/commerce.models';

export {
  ACADEMY_WORKSHOP_IMAGE,
  COURSE_CATEGORIES,
  HERO_IMAGE,
  PRODUCT_CATEGORIES,
  SEED_ARTICLES as EDITORIAL_ARTICLES,
  SEED_COURSES as FANDOGH_COURSES,
  SEED_PRODUCTS as FANDOGH_PRODUCTS,
  SEED_TESTIMONIALS as TESTIMONIALS
} from '../domain/seed/fandogh.seed';
