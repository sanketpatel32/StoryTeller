// @vitest-environment jsdom
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import axios from 'axios';
import UserProvider from '../src/context/userContext';
import ModalProvider from '../src/context/ModalContext';
import { FilterProvider } from '../src/context/FilterContext';
import App from '../src/App';

const profile = { _id: 'user', username: 'sam', likes: [], bookmarks: [] };
const story = { _id: 'one', slides: [{ heading: 'First', description: 'Intro', imageUrl: '/image' }], totalLikes: 0 };
const other = { ...story, _id: 'two', slides: [{ ...story.slides[0], heading: 'Second' }] };

function open(path = '/', signedIn = true) {
    vi.spyOn(axios, 'get').mockImplementation(async (url, { params }) => {
        if (url === '/api/auth/load') {
            if (!signedIn) throw new Error('No session');
            return { data: profile };
        }
        if (url === '/api/story/getById/one') return { data: { story } };
        if (url === '/api/story/mybookmark') return { data: { bookmarks: [story] } };
        if (url !== '/api/story/getAll') throw new Error(url);
        return { data: { stories: params.category === 'food' ? [story, other] : [] } };
    });
    render(<MemoryRouter initialEntries={[path]}>
        <UserProvider><FilterProvider><ModalProvider><App /></ModalProvider></FilterProvider></UserProvider>
    </MemoryRouter>);
}

afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
});

test('only the selected card opens and its share link uses the current origin', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    open();
    fireEvent.click(await screen.findByText('Second'));
    expect(screen.getAllByLabelText('Close story')).toHaveLength(1);
    fireEvent.click(screen.getByLabelText('Copy link'));
    expect(writeText).toHaveBeenCalledWith(location.origin + '/story/two');
    fireEvent.click(screen.getByLabelText('Close story'));
    expect(screen.queryByLabelText('Copy link')).toBeNull();
});

test('a direct link loads without a session and prompts for login before liking', async () => {
    open('/story/one', false);
    fireEvent.click(await screen.findByLabelText('Like'));
    expect(await screen.findByText('Login to SwipTroy')).toBeTruthy();
});

test('a bookmark is marked only after a successful write', async () => {
    const save = vi.spyOn(axios, 'put').mockRejectedValueOnce(new Error('offline')).mockResolvedValue({ data: { story } });
    open('/story/one');
    const button = await screen.findByLabelText('Bookmark');
    fireEvent.click(button);
    await waitFor(() => expect(save).toHaveBeenCalledWith('/api/story/bookmark/one'));
    expect(button.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(button);
    await waitFor(() => expect(button.getAttribute('aria-pressed')).toBe('true'));
});

test('posting requires three complete slides and sends no author override', async () => {
    const post = vi.spyOn(axios, 'post').mockResolvedValue({ data: { story } });
    open();
    fireEvent.click(await screen.findByText('Add Story'));
    fireEvent.click(screen.getByText('Post'));
    expect(screen.getByRole('alert').textContent).toContain('slide 1');
    expect(post).not.toHaveBeenCalled();
    for (let i = 1; i <= 3; i++) {
        fireEvent.change(screen.getByPlaceholderText('Your Heading'), { target: { value: 'Slide ' + i } });
        fireEvent.change(screen.getByPlaceholderText('Story Description'), { target: { value: 'Text' } });
        fireEvent.change(screen.getByPlaceholderText('Add Image URL'), { target: { value: '/image' } });
        fireEvent.change(screen.getByRole('combobox'), { target: { value: 'food' } });
        if (i !== 3) fireEvent.click(screen.getByText('Next'));
    }
    fireEvent.click(screen.getByText('Post'));
    await waitFor(() => expect(screen.queryByText('Post')).toBeNull());
    expect(post).toHaveBeenCalledWith('/api/story/create', { slides: [1, 2, 3].map(i => ({
        heading: 'Slide ' + i, description: 'Text', imageUrl: '/image', category: 'food',
    })) });
});

test('a signed-out visitor never requests a private feed', async () => {
    open('/bookmark', false);
    expect(await screen.findByText(/Sign in to view/)).toBeTruthy();
    expect(axios.get).toHaveBeenCalledTimes(1);
});
