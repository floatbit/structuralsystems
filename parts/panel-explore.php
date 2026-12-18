<?php
$category_terms = get_terms(['taxonomy' => 'project-category', 'hide_empty' => false]);
$category_terms = is_wp_error($category_terms) ? [] : $category_terms;
$category_lookup = [];
foreach ($category_terms as $term) $category_lookup[$term->term_id] = $term;
$category_roots = [];
$category_groups = [];
foreach ($category_terms as $term) {
    if (!$term->parent) { $category_roots[] = $term; continue; }
    $ancestors = [];
    $parent = (int) $term->parent;
    while ($parent && isset($category_lookup[$parent]) && !in_array($parent, $ancestors, true)) {
        $ancestors[] = $parent;
        $parent = (int) $category_lookup[$parent]->parent;
    }
    if (!$ancestors) continue;
    $root_id = end($ancestors);
    $category_groups[$root_id][] = ['term' => $term, 'ancestors' => $ancestors];
}
?>
<div class="panel panel-explore hidden" data-depth="1">
    <button class="close absolute" aria-label="Close explore">&times;</button>
    <div class="container panel-tools-layout">
        <?php get_template_part('parts/panel-tools-header'); ?>
        <p class="explore-description">Filter the model archive by structural system and year.</p>
        <form action="#" class="explore-form">
            <div class="explore-scroll">
            <div class="explore-columns">
                <section class="explore-categories">
                    <div class="explore-heading"><h3><img src="<?php echo esc_url(assets_url('/dist/images/label-category.svg')); ?>" alt="Category" height="24"></h3><span class="category-selection-count"></span></div>
                    <div class="checkboxes">
                        <?php foreach ($category_roots as $term): ?>
                            <div class="checkbox">
                                <input type="checkbox" value="<?php echo esc_attr($term->term_id); ?>" id="project-category-<?php echo esc_attr($term->term_id); ?>" name="category-<?php echo esc_attr($term->term_id); ?>" data-category-root="<?php echo esc_attr($term->term_id); ?>">
                                <label for="project-category-<?php echo esc_attr($term->term_id); ?>"><?php echo esc_html($term->name); ?></label>
                            </div>
                        <?php endforeach; ?>
                    </div>
                </section>
                <section class="explore-years">
                    <div class="explore-heading"><h3><img src="<?php echo esc_url(assets_url('/dist/images/label-model-year.svg')); ?>" alt="Model Year" height="24"></h3><span class="year-selection-count"></span></div>
                    <div class="checkboxes">
                        <?php
                        $terms = get_terms(array(
                            'taxonomy' => 'project-year',
                            'hide_empty' => true, // Only get terms that have posts associated with them
                        ));

                        if (!empty($terms) && !is_wp_error($terms)) {
                            foreach ($terms as $term) {
                                echo '<div class="checkbox">';
                                echo '<input type="checkbox" value="' . esc_attr($term->term_id) . '" id="project-year-' . esc_attr($term->term_id) . '" name="year-' . esc_attr($term->term_id) . '">';
                                echo '<label for="project-year-' . esc_attr($term->term_id) . '">' . esc_html($term->name) . '</label>';
                                echo '</div>';
                            }
                        }
                        ?>
                    </div>
                    <div class="explore-legend"><span>Available</span><span>Selected</span></div>
                </section>
            </div>
            <section class="explore-subcategories" hidden>
                <div class="explore-heading"><h3><img src="<?php echo esc_url(assets_url('/dist/images/label-subcategories.svg')); ?>" alt="Subcategories" height="24"></h3><span class="subcategory-selection-count"></span></div>
                <?php foreach ($category_roots as $parent):
                    $children = $category_groups[$parent->term_id] ?? [];
                    if (!$children) continue;
                ?>
                <section class="explore-subcategory-group" data-subcategory-parent="<?php echo esc_attr($parent->term_id); ?>" aria-labelledby="subcategory-heading-<?php echo esc_attr($parent->term_id); ?>" hidden>
                    <h4 id="subcategory-heading-<?php echo esc_attr($parent->term_id); ?>"><?php echo esc_html($parent->name); ?></h4>
                    <div class="checkboxes">
                        <?php foreach ($children as $child): $term = $child['term']; ?>
                        <div class="checkbox">
                            <input type="checkbox" value="<?php echo esc_attr($term->term_id); ?>" id="project-category-<?php echo esc_attr($term->term_id); ?>" name="category-<?php echo esc_attr($term->term_id); ?>" data-category-root="<?php echo esc_attr($parent->term_id); ?>" data-category-ancestors="<?php echo esc_attr(implode(',', $child['ancestors'])); ?>">
                            <label for="project-category-<?php echo esc_attr($term->term_id); ?>"><?php echo esc_html($term->name); ?></label>
                        </div>
                        <?php endforeach; ?>
                    </div>
                </section>
                <?php endforeach; ?>
            </section>
            </div>
            <footer class="explore-footer">
                <p class="small total-projects hidden">
                    Total projects: <span class="total-projects-counter">0</span>
                </p>
                <p class="explore-actions">
                    <input type="submit" value="Apply" class="btn btn-primary">
                    <a href="#" class="ml-5 clear-filters">Clear Filters</a>
                </p>
                <p class="explore-selection-summary" aria-live="polite"></p>
            </footer>
        </form>
    </div>
</div>
