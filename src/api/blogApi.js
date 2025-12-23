import { supabase } from '@/lib/customSupabaseClient';

/**
 * Fetches all blog posts, ordered by creation date (descending).
 * @returns {Promise<{data: any[] | null, error: any | null}>}
 */
export const getBlogPosts = async () => {
  const { data, error } = await supabase
    .from('blog_posts')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching blog posts:', error.message);
    return { data: [], error };
  }
  return { data, error: null };
};

/**
 * Fetches a single blog post by its ID.
 * @param {string} id - The UUID of the blog post.
 * @returns {Promise<{data: any | null, error: any | null}>}
 */
export const getBlogPostById = async (id) => {
  if (!id) return { data: null, error: 'No ID provided' };

  const { data, error } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching blog post:', error.message);
    return { data: null, error };
  }
  return { data, error: null };
};

/**
 * Creates a new blog post.
 * @param {object} postData - The data for the new post.
 * @returns {Promise<{data: any[] | null, error: any | null}>}
 */
export const createBlogPost = async (postData) => {
  const { data, error } = await supabase
    .from('blog_posts')
    .insert([postData])
    .select();

  if (error) {
    console.error('Error creating blog post:', error.message);
  }
  return { data, error };
};

/**
 * Updates an existing blog post.
 * @param {string} id - The UUID of the post to update.
 * @param {object} postData - The updated data for the post.
 * @returns {Promise<{data: any[] | null, error: any | null}>}
 */
export const updateBlogPost = async (id, postData) => {
  const { data, error } = await supabase
    .from('blog_posts')
    .update(postData)
    .eq('id', id)
    .select();

  if (error) {
    console.error('Error updating blog post:', error.message);
  }
  return { data, error };
};

/**
 * Deletes a blog post by its ID.
 * @param {string} id - The UUID of the post to delete.
 * @returns {Promise<{data: null, error: any | null}>}
 */
export const deleteBlogPost = async (id) => {
  const { data, error } = await supabase
    .from('blog_posts')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting blog post:', error.message);
  }
  return { data, error };
};

/**
 * Uploads an image for a blog post to Supabase storage.
 * @param {File} file - The image file to upload.
 * @returns {Promise<{publicUrl: string | null, error: any | null}>}
 */
export const uploadBlogImage = async (file) => {
  try {
    if (!file) return { error: 'No file provided' };

    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `${fileName}`;

    // Upload the file to the 'blog' bucket
    const { error: uploadError } = await supabase.storage
      .from('blog')
      .upload(filePath, file);

    if (uploadError) {
      return { error: uploadError };
    }

    // Get the public URL
    const { data: { publicUrl } } = supabase.storage
      .from('blog')
      .getPublicUrl(filePath);

    return { publicUrl, error: null };
  } catch (error) {
    return { error };
  }
};