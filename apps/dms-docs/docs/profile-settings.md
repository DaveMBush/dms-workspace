# Profile Settings

The **User Profile** page is where you manage your account: who you are, how long your current session has been alive, and the security actions (change password, change email, sign out). It's also where DMS surfaces your income-handling preference — which of your symbols count as **Tax Free Income**.

Open it from the top-right toolbar: click your user menu (the person icon) → **Profile**.

![User Profile page](/dms-workspace/images/profile.png)

## What's on the page

The page has two sections, each a grid of cards:

**Profile Information**

- **User Information** — your username, email address (with a verified/unverified indicator), account creation date, and last-modified date.
- **Session Information** — login time, current session duration, token expiry time, and live session status (*Active*). This is the same data behind the "Session Expiring Soon" warning described in [Getting Started](./getting-started.md).

**Security Settings**

- **Change Password** — enter your current password plus a new one (minimum 8 characters) twice.
- **Change Email** — shows your current email and lets you set a new one; the new address must be valid.
- **Account Actions** — two buttons: **Sign Out** (this device) and **Sign Out All Devices**.

## How to: Check or extend your session

1. Open **Profile** from the user menu in the top-right toolbar.
2. Read the *Session Information* card — it shows when you logged in, how long the session has lasted, and exactly when the token expires.
3. If the expiry is close, either wait for the "Session Expiring Soon" dialog (which offers **Extend Session**) or sign out now via *Account Actions*.

## How to: Change your password

1. In the *Change Password* card, enter your **Current Password**.
2. Enter the new password in **New Password** and repeat it in **Confirm New Password** — at least 8 characters.
3. Click **Change Password**. A spinner shows while it's processed; on success you can continue with the new password next time you sign in.

## How to: Change your email

1. In the *Change Email* card, note the displayed current email.
2. Type the new address into **New Email** and click **Change Email**.
3. The verified indicator on the *User Information* card reflects whether the (new) address has been confirmed.

## How to: Sign out

1. In the *Account Actions* card, click **Sign Out** to end this device's session — you return to the sign-in screen.
2. Click **Sign Out All Devices** when you've left a shared or public machine; it revokes every active session for your account, not just this one.

## Tax-free income handling

DMS tracks tax-free distributions separately from taxable ones: the summary's allocation pie splits out a **Tax Free** slice, so which symbols count as tax-free changes what your numbers say. The setting is per-symbol — each universe entry carries a risk group of **Equities**, **Income**, or **Tax Free Income**.

1. Go to [Universe](./universe.md).
2. For a new symbol: use **Add Symbol** and choose **Tax Free Income** as its Risk Group (required field in the dialog).
3. To re-classify an existing symbol, update its risk group from the universe table — moving it into *Tax Free Income* is what makes its distributions count toward the tax-free slice of your summary.
4. Use the **Risk Group** filter on the Universe page to list everything currently classified as Tax Free and double-check the set.

## Tips & Best Practices

- **Use Sign Out All Devices on shared machines.** A plain sign-out only ends this tab's session; the all-devices option is what actually protects a public computer.
- **Watch the token expiry, not just the warning.** The *Session Information* card tells you exactly when your token lapses — useful if you're about to step away for longer than that window.
- **Keep tax-free symbols current.** If a fund's distribution character changes (or you add a new muni CEF), move it in and out of the Tax Free Income list so your summary's allocation stays honest.
- **Change email before you need it.** A stale, unverified email means you can't recover access — fix it while you still have a working session.
