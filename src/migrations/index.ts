import * as migration_20260727_101107_production_baseline from './20260727_101107_production_baseline';
import * as migration_20260727_131359_image_optimization_settings from './20260727_131359_image_optimization_settings';
import * as migration_20260728_101500_configurable_sku_rules from './20260728_101500_configurable_sku_rules';
import * as migration_20260729_140108_media_text_block from './20260729_140108_media_text_block';
import * as migration_20260730_053858_media_text_layouts from './20260730_053858_media_text_layouts';
import * as migration_20260731_075754_m9_page_builder_foundations from './20260731_075754_m9_page_builder_foundations';
import * as migration_20260731_101005_m9_content_block_polish from './20260731_101005_m9_content_block_polish';
import * as migration_20260731_113512_m9_new_content_blocks from './20260731_113512_m9_new_content_blocks';
import * as migration_20260803_060000_redact_download_access_codes from './20260803_060000_redact_download_access_codes';
import * as migration_20260804_133553_m10_multilingual_foundation from './20260804_133553_m10_multilingual_foundation';
import * as migration_20260805_130000_m10_ui_text_overrides from './20260805_130000_m10_ui_text_overrides';
import * as migration_20261014_063557_security_auth_fields from './20261014_063557_security_auth_fields';
import * as migration_20261116_072908_locale_parent_indexes from './20261116_072908_locale_parent_indexes';
import * as migration_20261116_090430_catalog_mcp from './20261116_090430_catalog_mcp';
import * as migration_20261116_121118_catalog_image_upload from './20261116_121118_catalog_image_upload';
import * as migration_20261116_133315_category_display_order from './20261116_133315_category_display_order';
import * as migration_20261116_134731_product_catalog_order from './20261116_134731_product_catalog_order';
import * as migration_20261117_074946_portal_mcp_permissions from './20261117_074946_portal_mcp_permissions';
import * as migration_20261117_081051_product_content_review from './20261117_081051_product_content_review';
import * as migration_20261117_092007_mcp_site_backups from './20261117_092007_mcp_site_backups';
import * as migration_20261117_100119_localized_media_and_address from './20261117_100119_localized_media_and_address';
import * as migration_20261117_101059_english_link_defaults from './20261117_101059_english_link_defaults';
import * as migration_20261117_115358_news_homepage_visibility from './20261117_115358_news_homepage_visibility';
import * as migration_20261119_141442_catalog_studio from './20261119_141442_catalog_studio';
import * as migration_20261210_100948_localized_contact_phones from './20261210_100948_localized_contact_phones';
import * as migration_20261211_172000_category_photo_ratio from './20261211_172000_category_photo_ratio';
import * as migration_20261212_113824_product_gallery_layout from './20261212_113824_product_gallery_layout';
import * as migration_20261212_133631_variant_color_options from './20261212_133631_variant_color_options';
import * as migration_20261212_140354_product_films_and_closeups from './20261212_140354_product_films_and_closeups';
import * as migration_20261212_163527_product_presentation_controls from './20261212_163527_product_presentation_controls';
import * as migration_20261212_170309_page_studios from './20261212_170309_page_studios';
import * as migration_20261212_170801_category_strip_media from './20261212_170801_category_strip_media';
import * as migration_20261212_173350_option_galleries from './20261212_173350_option_galleries';
import * as migration_20261212_182153_product_accessories from './20261212_182153_product_accessories';
import * as migration_20261212_184644_catalog_and_documents from './20261212_184644_catalog_and_documents';
import * as migration_20261212_195005_catalog_image_visibility from './20261212_195005_catalog_image_visibility';
import * as migration_20261212_202629_page_design from './20261212_202629_page_design';
import * as migration_20261212_210632_footer_navigation from './20261212_210632_footer_navigation';
import * as migration_20261214_091107_quick_contact_second_phone from './20261214_091107_quick_contact_second_phone';
import * as migration_20261214_102014_brand_copy_defaults from './20261214_102014_brand_copy_defaults';
import * as migration_20261214_103635_local_product_films from './20261214_103635_local_product_films';
import * as migration_20261214_155008_storefront_locales from './20261214_155008_storefront_locales';
import * as migration_20261214_155009_storefront_content from './20261214_155009_storefront_content';
import * as migration_20261214_161300_catalog_terms from './20261214_161300_catalog_terms';
import * as migration_20261214_203213_role_permissions from './20261214_203213_role_permissions';
import * as migration_20261215_090800_catalog_seating_covers from './20261215_090800_catalog_seating_covers';
import * as migration_20261215_104100_category_product_order from './20261215_104100_category_product_order';

export const migrations = [
  {
    up: migration_20260727_101107_production_baseline.up,
    down: migration_20260727_101107_production_baseline.down,
    name: '20260727_101107_production_baseline',
  },
  {
    up: migration_20260727_131359_image_optimization_settings.up,
    down: migration_20260727_131359_image_optimization_settings.down,
    name: '20260727_131359_image_optimization_settings',
  },
  {
    up: migration_20260728_101500_configurable_sku_rules.up,
    down: migration_20260728_101500_configurable_sku_rules.down,
    name: '20260728_101500_configurable_sku_rules',
  },
  {
    up: migration_20260729_140108_media_text_block.up,
    down: migration_20260729_140108_media_text_block.down,
    name: '20260729_140108_media_text_block',
  },
  {
    up: migration_20260730_053858_media_text_layouts.up,
    down: migration_20260730_053858_media_text_layouts.down,
    name: '20260730_053858_media_text_layouts',
  },
  {
    up: migration_20260731_075754_m9_page_builder_foundations.up,
    down: migration_20260731_075754_m9_page_builder_foundations.down,
    name: '20260731_075754_m9_page_builder_foundations',
  },
  {
    up: migration_20260731_101005_m9_content_block_polish.up,
    down: migration_20260731_101005_m9_content_block_polish.down,
    name: '20260731_101005_m9_content_block_polish',
  },
  {
    up: migration_20260731_113512_m9_new_content_blocks.up,
    down: migration_20260731_113512_m9_new_content_blocks.down,
    name: '20260731_113512_m9_new_content_blocks',
  },
  {
    up: migration_20260803_060000_redact_download_access_codes.up,
    down: migration_20260803_060000_redact_download_access_codes.down,
    name: '20260803_060000_redact_download_access_codes',
  },
  {
    up: migration_20260804_133553_m10_multilingual_foundation.up,
    down: migration_20260804_133553_m10_multilingual_foundation.down,
    name: '20260804_133553_m10_multilingual_foundation',
  },
  {
    up: migration_20260805_130000_m10_ui_text_overrides.up,
    down: migration_20260805_130000_m10_ui_text_overrides.down,
    name: '20260805_130000_m10_ui_text_overrides',
  },
  {
    up: migration_20261014_063557_security_auth_fields.up,
    down: migration_20261014_063557_security_auth_fields.down,
    name: '20261014_063557_security_auth_fields',
  },
  {
    up: migration_20261116_072908_locale_parent_indexes.up,
    down: migration_20261116_072908_locale_parent_indexes.down,
    name: '20261116_072908_locale_parent_indexes',
  },
  {
    up: migration_20261116_090430_catalog_mcp.up,
    down: migration_20261116_090430_catalog_mcp.down,
    name: '20261116_090430_catalog_mcp',
  },
  {
    up: migration_20261116_121118_catalog_image_upload.up,
    down: migration_20261116_121118_catalog_image_upload.down,
    name: '20261116_121118_catalog_image_upload',
  },
  {
    up: migration_20261116_133315_category_display_order.up,
    down: migration_20261116_133315_category_display_order.down,
    name: '20261116_133315_category_display_order',
  },
  {
    up: migration_20261116_134731_product_catalog_order.up,
    down: migration_20261116_134731_product_catalog_order.down,
    name: '20261116_134731_product_catalog_order',
  },
  {
    up: migration_20261117_074946_portal_mcp_permissions.up,
    down: migration_20261117_074946_portal_mcp_permissions.down,
    name: '20261117_074946_portal_mcp_permissions',
  },
  {
    up: migration_20261117_081051_product_content_review.up,
    down: migration_20261117_081051_product_content_review.down,
    name: '20261117_081051_product_content_review',
  },
  {
    up: migration_20261117_092007_mcp_site_backups.up,
    down: migration_20261117_092007_mcp_site_backups.down,
    name: '20261117_092007_mcp_site_backups',
  },
  {
    up: migration_20261117_100119_localized_media_and_address.up,
    down: migration_20261117_100119_localized_media_and_address.down,
    name: '20261117_100119_localized_media_and_address',
  },
  {
    up: migration_20261117_101059_english_link_defaults.up,
    down: migration_20261117_101059_english_link_defaults.down,
    name: '20261117_101059_english_link_defaults',
  },
  {
    up: migration_20261117_115358_news_homepage_visibility.up,
    down: migration_20261117_115358_news_homepage_visibility.down,
    name: '20261117_115358_news_homepage_visibility',
  },
  {
    up: migration_20261119_141442_catalog_studio.up,
    down: migration_20261119_141442_catalog_studio.down,
    name: '20261119_141442_catalog_studio',
  },
  {
    up: migration_20261210_100948_localized_contact_phones.up,
    down: migration_20261210_100948_localized_contact_phones.down,
    name: '20261210_100948_localized_contact_phones',
  },
  {
    up: migration_20261211_172000_category_photo_ratio.up,
    down: migration_20261211_172000_category_photo_ratio.down,
    name: '20261211_172000_category_photo_ratio',
  },
  {
    up: migration_20261212_113824_product_gallery_layout.up,
    down: migration_20261212_113824_product_gallery_layout.down,
    name: '20261212_113824_product_gallery_layout',
  },
  {
    up: migration_20261212_133631_variant_color_options.up,
    down: migration_20261212_133631_variant_color_options.down,
    name: '20261212_133631_variant_color_options',
  },
  {
    up: migration_20261212_140354_product_films_and_closeups.up,
    down: migration_20261212_140354_product_films_and_closeups.down,
    name: '20261212_140354_product_films_and_closeups',
  },
  {
    up: migration_20261212_163527_product_presentation_controls.up,
    down: migration_20261212_163527_product_presentation_controls.down,
    name: '20261212_163527_product_presentation_controls',
  },
  {
    up: migration_20261212_170309_page_studios.up,
    down: migration_20261212_170309_page_studios.down,
    name: '20261212_170309_page_studios',
  },
  {
    up: migration_20261212_170801_category_strip_media.up,
    down: migration_20261212_170801_category_strip_media.down,
    name: '20261212_170801_category_strip_media',
  },
  {
    up: migration_20261212_173350_option_galleries.up,
    down: migration_20261212_173350_option_galleries.down,
    name: '20261212_173350_option_galleries',
  },
  {
    up: migration_20261212_182153_product_accessories.up,
    down: migration_20261212_182153_product_accessories.down,
    name: '20261212_182153_product_accessories',
  },
  {
    up: migration_20261212_184644_catalog_and_documents.up,
    down: migration_20261212_184644_catalog_and_documents.down,
    name: '20261212_184644_catalog_and_documents',
  },
  {
    up: migration_20261212_195005_catalog_image_visibility.up,
    down: migration_20261212_195005_catalog_image_visibility.down,
    name: '20261212_195005_catalog_image_visibility',
  },
  {
    up: migration_20261212_202629_page_design.up,
    down: migration_20261212_202629_page_design.down,
    name: '20261212_202629_page_design',
  },
  {
    up: migration_20261212_210632_footer_navigation.up,
    down: migration_20261212_210632_footer_navigation.down,
    name: '20261212_210632_footer_navigation',
  },
  {
    up: migration_20261214_091107_quick_contact_second_phone.up,
    down: migration_20261214_091107_quick_contact_second_phone.down,
    name: '20261214_091107_quick_contact_second_phone',
  },
  {
    up: migration_20261214_102014_brand_copy_defaults.up,
    down: migration_20261214_102014_brand_copy_defaults.down,
    name: '20261214_102014_brand_copy_defaults',
  },
  {
    up: migration_20261214_103635_local_product_films.up,
    down: migration_20261214_103635_local_product_films.down,
    name: '20261214_103635_local_product_films',
  },
  {
    up: migration_20261214_155008_storefront_locales.up,
    down: migration_20261214_155008_storefront_locales.down,
    name: '20261214_155008_storefront_locales',
  },
  {
    up: migration_20261214_155009_storefront_content.up,
    down: migration_20261214_155009_storefront_content.down,
    name: '20261214_155009_storefront_content',
  },
  {
    up: migration_20261214_161300_catalog_terms.up,
    down: migration_20261214_161300_catalog_terms.down,
    name: '20261214_161300_catalog_terms',
  },
  {
    up: migration_20261214_203213_role_permissions.up,
    down: migration_20261214_203213_role_permissions.down,
    name: '20261214_203213_role_permissions'
  },
  {
    up: migration_20261215_090800_catalog_seating_covers.up,
    down: migration_20261215_090800_catalog_seating_covers.down,
    name: '20261215_090800_catalog_seating_covers',
  },
  {
    up: migration_20261215_104100_category_product_order.up,
    down: migration_20261215_104100_category_product_order.down,
    name: '20261215_104100_category_product_order',
  },
];
