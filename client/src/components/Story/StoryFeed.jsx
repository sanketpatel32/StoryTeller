import { useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { UserContext } from '../../context/userContext';
import StoryComponent from './StoryComponent';
import style from './StoryFeed.module.css';

export default function StoryFeed({ category, bookmarks = false }) {
    const { userDetails, revision } = useContext(UserContext);
    const [page, setPage] = useState(1);
    const [stories, setStories] = useState([]);
    const [status, setStatus] = useState('loading');
    const userId = category ? undefined : userDetails?._id;

    useEffect(() => {
        if (!category && !userId) return;
        const controller = new AbortController();
        const { signal } = controller;
        setStatus('loading');
        const url = bookmarks ? '/api/story/mybookmark' : '/api/story/getAll';
        axios.get(url, { signal, params: bookmarks ? {} : { category, userId, page } })
            .then(({ data }) => {
                if (signal.aborted) return;
                setStories(bookmarks ? data.bookmarks : data.stories);
                setStatus('ready');
            })
            .catch(() => { if (!signal.aborted) setStatus('error'); });
        return () => controller.abort();
    }, [category, userId, page, bookmarks, revision]);

    if (!category && !userId) return <p>Sign in to view your stories and bookmarks.</p>;
    const title = category ? 'Top Stories About ' + category : bookmarks ? 'Your Bookmarks' : 'Your Stories';
    return (
        <div className={style.container}>
            <h1>{title}</h1>
            {status === 'loading' && <p role="status">Loading stories...</p>}
            {status === 'error' && <p role="alert">Could not load stories. Try reloading the page.</p>}
            {status === 'ready' && <>
                <div className={style.feed}>
                    {stories.length === 0 ? <div className={style.empty}>No stories available</div> :
                        <div className={style.story_container}>
                            {stories.map(story => <StoryComponent key={story._id} story={story} />)}
                        </div>}
                </div>
                {!bookmarks && stories.length === page * 4 && page < 25 &&
                    <button className={`${style.button} ${style.pink}`} onClick={() => setPage(page + 1)}>See More</button>}
                {page > 1 && <button className={`${style.button} ${style.pink}`} onClick={() => setPage(1)}>See Less</button>}
            </>}
        </div>
    );
}
