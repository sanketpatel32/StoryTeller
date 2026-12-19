import style from './Home.module.css';
import Category from './category.jsx';
import StoryBox from '../Story/Story.jsx';

export default function Home() {
    return (
        <div className={style.container}>
            <Category />
            <StoryBox />
        </div>
    );
}
