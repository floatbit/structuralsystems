<div class="z-20 panel panel-search panel-favorites hidden" data-depth="1" role="region" aria-label="Favorites" data-url="<?php echo esc_url(admin_url('admin-ajax.php')); ?>">
    <button class="close" aria-label="Close favorites">&times;</button>
    <div class="container panel-tools-layout">
        <?php get_template_part('parts/panel-tools-header'); ?>
        <h2>Favorites</h2>
        <div class="favorites-results" aria-live="polite"></div>
    </div>
</div>
