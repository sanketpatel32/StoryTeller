import { useState, useContext } from 'react';
import style from './NavBar.module.css';
import { CiBookmark } from "react-icons/ci";
import sideMenuBarIcon from '../../assets/sideMenuBarIcon.png';
import { useNavigate } from 'react-router-dom';
import RegisterModal from "../../components/Modals/RegisterModal";
import LoginModal from '../../components/Modals/LoginModal';
import AddStoryModal from '../../components/Modals/AddStoryModal';
import { UserContext } from "../../context/userContext";
import { ModalContext } from '../../context/ModalContext';
import { toast } from 'react-toastify';
import axios from 'axios';

const NavBar = () => {
    const { userDetails, setUserDetails, isLoggedIn } = useContext(UserContext);
    const { isRegisterModalOpen, setIsRegisterModalOpen, isLoginModalOpen, setIsLoginModalOpen, isAddStoryModalOpen, setIsAddStoryModalOpen } = useContext(ModalContext);

    const navigate = useNavigate();
    const [logoutDiv, setlogoutDiv] = useState(false);
    const logoutDivClickHandler = () => {

        setlogoutDiv(!logoutDiv);
    }
    const logoutClickHandler = async () => {
        try {
            await axios.post('/api/auth/logout');
            setlogoutDiv(false);
            setUserDetails(null);
            setIsAddStoryModalOpen(false);
            navigate('/');
            toast.success('Signed out');
        } catch {
            toast.error('Could not sign out. Please try again.');
        }
    };

    return (
        <div className={style.container}>
            <div className={style.title} onClick={() => navigate('/')}>
                SwipTroy
            </div>
            <div className={style.rightSide}>
                {isLoggedIn ? (
                    <div className={style.loggedInContent}>
                        <div className={`${style.button} ${style.pink}`} onClick={() => navigate('/bookmark')}>
                            <CiBookmark /> Bookmarks
                        </div>
                        <div className={`${style.button} ${style.pink}`} onClick={() => setIsAddStoryModalOpen(true)}>Add Story</div>
                        {isAddStoryModalOpen && <AddStoryModal />}
                        <img src={userDetails.profilePic} className={style.profilePic} alt="Profile" />
                        <div className={style.sideMenuBarIcon}>
                            <img src={sideMenuBarIcon} alt="Account menu" onClick={logoutDivClickHandler} />
                        </div>
                        {
                            logoutDiv ? <div className={style.dropdown}>
                                <p>{userDetails.username}</p>
                                <div className={`${style.button} ${style.pink}`} onClick={logoutClickHandler} >
                                    Logout
                                </div>
                            </div> : <div></div>
                        }

                    </div>
                ) : (
                    <div className={style.loggedOutContent}>
                        <div className={`${style.button} ${style.pink}`} onClick={() => setIsRegisterModalOpen(true)}>
                            Register Now
                        </div>
                        {isRegisterModalOpen && <RegisterModal setIsOpen={setIsRegisterModalOpen} />}
                        <div className={`${style.button} ${style.lightBlue}`} onClick={() => setIsLoginModalOpen(true)}>
                            Sign In
                        </div>
                        {isLoginModalOpen && <LoginModal setIsOpen={setIsLoginModalOpen} />}
                    </div>
                )}
            </div>
        </div>
    );
};


export default NavBar;
