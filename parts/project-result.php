<?php
$project_id = $args['project_id'];
$permalink = get_permalink($project_id);
$thumbnail = wp_get_attachment_image_src(get_post_thumbnail_id($project_id), 'large');
$ratio = $thumbnail && $thumbnail[2] > 0 ? $thumbnail[1] / $thumbnail[2] : 1;
$eyebrow = get_field('eyebrow', $project_id);
?>
<li data-post-id="<?php echo esc_attr($project_id); ?>">
    <a class="search-project" href="<?php echo esc_url($permalink); ?>" data-post-id="<?php echo esc_attr($project_id); ?>" <?php if (!empty($args['ajax_link'])): ?>data-permalink="<?php echo esc_url($permalink); ?>" data-content-type="project"<?php endif; ?>>
        <span class="search-project-thumbnail"><span class="search-project-image" style="--project-image-ratio:<?php echo esc_attr($ratio); ?>">
            <?php echo get_the_post_thumbnail($project_id, 'large', ['alt' => '', 'sizes' => '(min-width:1024px) 20vw, 50vw', 'loading' => 'lazy']); ?>
            <span class="search-project-number"><?php echo esc_html(get_field('box_number', $project_id)); ?></span>
        </span></span>
        <span class="search-project-title">
            <?php if ($eyebrow): ?><span class="project-eyebrow" data-project-eyebrow="<?php echo esc_attr($project_id); ?>"><?php echo esc_html($eyebrow); ?></span><?php endif; ?>
            <span><em>Inspired By</em> <?php echo esc_html(get_the_title($project_id)); ?></span>
        </span>
    </a>
    <?php if (!empty($args['removable'])): ?>
    <button type="button" class="remove-favorite" data-remove-favorite="<?php echo esc_attr($project_id); ?>" aria-label="<?php echo esc_attr('Remove ' . get_the_title($project_id) . ' from favorites'); ?>">&times; Remove</button>
    <?php endif; ?>
</li>
