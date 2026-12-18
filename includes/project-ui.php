<?php
add_action('wp_ajax_structural_favorite_projects', 'structural_systems_favorite_projects');
add_action('wp_ajax_nopriv_structural_favorite_projects', 'structural_systems_favorite_projects');
function structural_systems_favorite_projects() {
    $encoded = $_POST['ids'] ?? '[]';
    $raw = is_string($encoded) ? json_decode(wp_unslash($encoded), true) : [];
    $ids = is_array($raw) ? array_values(array_filter(array_unique(array_map('absint', array_slice($raw, 0, 1000))))) : [];
    if (!$ids) { echo '<p>No favorites yet. Use the star on a project to save it.</p>'; wp_die(); }
    $projects = get_posts(['post_type' => 'project', 'post_status' => 'publish', 'post__in' => $ids, 'orderby' => 'post__in', 'posts_per_page' => -1]);
    echo '<p>' . count($projects) . ' favorite projects</p><ul class="search-projects">';
    foreach ($projects as $project) get_template_part('parts/project-result', null, ['project_id' => $project->ID, 'ajax_link' => true, 'removable' => true]);
    echo '</ul>';
    wp_die();
}

add_action('wp_ajax_structural_save_eyebrow', function () {
    check_ajax_referer('structural_eyebrow', 'nonce');
    $id = absint($_POST['post_id'] ?? 0);
    if (get_post_type($id) !== 'project' || !current_user_can('edit_post', $id)) wp_send_json_error(['message' => 'You cannot edit this project.'], 403);
    $text = sanitize_text_field(wp_unslash($_POST['eyebrow'] ?? ''));
    update_field('field_68e3d6c542145', $text, $id);
    wp_send_json_success(['text' => (string) get_field('eyebrow', $id)]);
});

add_action('wp_footer', function () {
    if (!is_user_logged_in()) return;
    ?>
    <dialog class="eyebrow-editor-dialog" aria-labelledby="eyebrow-editor-title" data-url="<?php echo esc_url(admin_url('admin-ajax.php')); ?>" data-nonce="<?php echo esc_attr(wp_create_nonce('structural_eyebrow')); ?>">
        <form>
            <h2 id="eyebrow-editor-title">Edit Eyebrow</h2>
            <label for="eyebrow-editor-text">Eyebrow text</label>
            <input id="eyebrow-editor-text" name="eyebrow" type="text" style="width:100%;color:#000">
            <p class="eyebrow-editor-status" role="status"></p>
            <div class="caption-editor-actions">
                <button type="button" data-cancel-eyebrow>Cancel</button>
                <button type="submit" class="btn">Save</button>
            </div>
        </form>
    </dialog>
    <?php
}, 6);
