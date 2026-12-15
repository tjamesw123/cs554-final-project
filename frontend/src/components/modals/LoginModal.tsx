import React, {useState, type Dispatch, type SetStateAction} from 'react';
import '../../App.css';
import ReactModal from 'react-modal';
import { pass } from 'three/tsl';
import * as helpers from '../../helpers';
import { login, register } from '../../auth';
import axios from 'axios';

//For react-modal
ReactModal.setAppElement('#root');
const customStyles = {
  overlay: {
    zIndex: 1000,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    pointerEvents: 'auto' as const
  },
  content: {
    top: '50%',
    left: '50%',
    right: 'auto',
    bottom: 'auto',
    marginRight: '-50%',
    transform: 'translate(-50%, -50%)',
    width: '50%',
    border: '1px solid #28547a',
    borderRadius: '4px',
    backgroundColor: '#16171d',
    pointerEvents: 'auto' as const
  }
};


export type LoginUser = {
  "email": string,
  "password": string
}


interface LoginModalProps {
  isOpen : boolean;
  handleClose : () => void;
  setLoggedIn : Dispatch<SetStateAction<boolean>>;
}

function LoginModal({isOpen, handleClose, setLoggedIn} : LoginModalProps) {
  const [showLoginModal, setShowLoginModal] = useState(isOpen);
  const [message, setMessage] = useState("");
  
  const handleCloseLoginModal = () => {
    setShowLoginModal(false);

    handleClose();
  };
  
  let email : HTMLInputElement | null;
  let password : HTMLInputElement | null;
  
  return (
    <div>
      <ReactModal
        // name='LoginModal'
        isOpen={showLoginModal}
        contentLabel='Sign Up User'
        style={customStyles}
      >
        <form
          className='form'
          id='login-user'
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              const tempLoginUser : LoginUser = {
                "email": helpers.checkEmail(helpers.validateString(email?.value, "email")),
                "password": helpers.checkPassword(helpers.validateString(password?.value, "password"))
              };

              console.log(tempLoginUser);

              try {
                  const response = await login(tempLoginUser);
                  setShowLoginModal(false);
                  setLoggedIn(true);
                  handleClose();
              } catch (err) {
                  if (axios.isAxiosError(err)) {
                      console.log("Status:", err.response?.status);
                      console.log("Error message:", err.response?.data);
                      setMessage(err.response?.data.error);
                  } else {
                      console.log("Unexpected error:", err);
                  }
              }
              
            } catch (err) {
              if (typeof err === "string") {
                setMessage(err);
              }
              if (err instanceof Error) {
                setMessage(err.message);
              }
            }
            
            
          }}
        >
        <div className='form-group'>
            <label>
            Email:
            <br />
            <input
                ref={(node) => {
                email = node;
                }}
            />
            </label>
        </div>
        <div className='form-group'>
            <label>
            Password:
            <br />
            <input
                type='password'
                ref={(node) => {
                password = node;
                }}
            />
            </label>
        </div>
          <br />
          <p>{message}</p>
          <br />
          <button className='button add-button' type='submit'>
            Login
          </button>
        </form>

        <button className='button cancel-button' onClick={handleCloseLoginModal}>
          Exit
        </button>
      </ReactModal>
    </div>
  );
}

export default LoginModal;
