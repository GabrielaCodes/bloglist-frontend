
import { useState } from 'react'

const BlogForm = ({ createBlog, cancel }) => {
  const [newTitle, setNewTitle] = useState('')
  const [newAuthor, setNewAuthor] = useState('')
  const [newUrl, setNewUrl] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()

    const blog = {
      title: newTitle,
      author: newAuthor,
      url: newUrl
    }

    const success = await createBlog(blog)

    if (success) {
      setNewTitle('')
      setNewAuthor('')
      setNewUrl('')
    }
  }

  return (
    <div>
      <h3>Create new blog</h3>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="title">title</label>
          <input
            id="title"
            value={newTitle}
            onChange={({ target }) => setNewTitle(target.value)}
          />
        </div>

        <div>
          <label htmlFor="author">author</label>
          <input
            id="author"
            value={newAuthor}
            onChange={({ target }) => setNewAuthor(target.value)}
          />
        </div>

        <div>
          <label htmlFor="url">url</label>
          <input
            id="url"
            value={newUrl}
            onChange={({ target }) => setNewUrl(target.value)}
          />
        </div>

        <button type="submit">create</button>
        <button type="button" onClick={cancel}>cancel</button>
      </form>
    </div>
  )
}

export default BlogForm
