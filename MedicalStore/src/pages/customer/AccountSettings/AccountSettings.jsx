// src/pages/customer/AccountSettings/AccountSettings.jsx
// Change Password used to sit under Saved Addresses on the account page. It
// has its own page now, reached from Account Settings in the sidebar (8 Dec).
import { Link } from 'react-router-dom'
import { FaArrowLeft } from 'react-icons/fa'

import ChangePasswordSection from '../../../components/customer/AccountExtras/ChangePasswordSection'

// Same page shell and card styles as MyAccount, so nothing new is styled.
import '../MyAccount/MyAccount.css'

function AccountSettings() {
    return (
        <section className="account-page">
            <div className="account-container">

                <div className="account-welcome">
                    <div>
                        <span>YOUR PERSONAL SPACE</span>

                        <h1>Account Settings</h1>

                        <p>Change the password you use to sign in.</p>
                    </div>
                </div>

                <div className="account-main">

                    {/* A single card does not need the full page width. */}
                    <div className="account-section" style={{ maxWidth: 560 }}>

                        <div className="account-section-header">
                            <div>
                                <span>SECURITY</span>
                                <h2>Change Password</h2>
                            </div>

                            <Link to="/account">
                                <FaArrowLeft /> My Account
                            </Link>
                        </div>

                        <ChangePasswordSection />

                    </div>

                </div>

            </div>
        </section>
    )
}

export default AccountSettings
