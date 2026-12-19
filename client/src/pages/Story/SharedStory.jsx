import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import StoryModal from '../../components/Modals/StoryModal';

export default function SharedStory() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [story, setStory] = useState();

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;
        setStory(undefined);
        axios.get('/api/story/getById/' + encodeURIComponent(id), { signal })
            .then(({ data }) => { if (!signal.aborted) setStory(data.story); })
            .catch(() => { if (!signal.aborted) setStory(null); });
        return () => controller.abort();
    }, [id]);

    if (story === undefined) return <p role="status">Loading story...</p>;
    if (!story) return <p role="alert">Story unavailable. <Link to="/">Browse stories</Link></p>;
    return <StoryModal key={id} story={story} closeModal={() => navigate('/')} />;
}
