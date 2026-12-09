// @vitest-environment jsdom
import { describe, test, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Blog from './Blog'

afterEach(() => {
  cleanup()
})

const blog = {
  title: 'Testing React components',
  author: 'Gabby',
  url: 'https://example.com',
  likes: 7,
  user: {
    name: 'Gabby',
    username: 'gabby'
  }
}

describe('Blog component', () => {
  test('renders title and author, but not URL or likes by default', () => {
    const likeBlog = vi.fn()

    const { container } = render(
      <Blog blog={blog} likeBlog={likeBlog} />
    )

    const titleAuthor = container.querySelector('.blog-title-author')

    expect(titleAuthor.textContent).toContain(blog.title)
    expect(titleAuthor.textContent).toContain(blog.author)

    expect(screen.queryByText(blog.url)).toBeNull()
    expect(container.querySelector('.blog-likes')).toBeNull()
  })

  test('shows URL and likes when view button is clicked', async () => {
    const user = userEvent.setup()
    const likeBlog = vi.fn()

    const { container } = render(
      <Blog blog={blog} likeBlog={likeBlog} />
    )

    await user.click(screen.getByText('view'))

    expect(screen.getByText(blog.url)).toBeTruthy()

    const likes = container.querySelector('.blog-likes')
    expect(likes.textContent).toContain(String(blog.likes))
  })

  test('calls like event handler twice when like button is clicked twice', async () => {
    const user = userEvent.setup()
    const likeBlog = vi.fn()

    render(
      <Blog blog={blog} likeBlog={likeBlog} />
    )

    await user.click(screen.getByText('view'))

    const likeButton = screen.getByText('like')

    await user.click(likeButton)
    await user.click(likeButton)

    expect(likeBlog).toHaveBeenCalledTimes(2)
    expect(likeBlog).toHaveBeenCalledWith(blog)
  })
})
