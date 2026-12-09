
import { useState } from 'react'

const Blog = ({ blog, likeBlog, deleteBlog, canDelete }) => {
  const [visible, setVisible] = useState(false)

  const blogStyle = {
    padding: 10,
    border: 'solid',
    borderWidth: 1,
    marginBottom: 5
  }

  return (
    <div className="blog" style={blogStyle}>
      {!visible ? (
        <div className="blog-title-author">
          {blog.title} {blog.author}
          <button onClick={() => setVisible(true)}>view</button>
        </div>
      ) : (
        <div className="blog-details">
          <div>
            {blog.title} {blog.author}
            <button onClick={() => setVisible(false)}>hide</button>
          </div>

          <div className="blog-url">{blog.url}</div>

          <div className="blog-likes">
            likes {blog.likes}
            <button onClick={() => likeBlog(blog)}>like</button>
          </div>

          <div>added by {blog.user?.name || 'Unknown user'}</div>

          {canDelete && (
            <button onClick={() => deleteBlog(blog)}>remove</button>
          )}
        </div>
      )}
    </div>
  )
}

export default Blog
