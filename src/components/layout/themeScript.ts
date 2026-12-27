/** Runs in <head> before anything is drawn, so a visitor who chose dark never sees a light flash. */
export const themeScript = `try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}`
