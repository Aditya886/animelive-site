// Crash protection. Without this, one error in one part of a page makes React remove everything, leaving a black screen.
import { Component } from 'react';

// A page file that no longer exists (an old tab after a new deploy) or a dropped connection: a reload fetches the right one.
const LOAD = /dynamically imported module|importing a module script|module script failed|preload CSS|ChunkLoadError|MIME type/i;
const K = 'al:reloaded';
function reloadOnce() {
  try { if (Date.now() - (+sessionStorage.getItem(K) || 0) < 60000) return false; sessionStorage.setItem(K, String(Date.now())); } catch { return false; }
  location.reload(); return true;
}
// Page files are tried three times before giving up.
export const load = fn => async () => { for (let i = 0; ; i++) { try { return await fn(); } catch (e) { if (i === 2) throw e; await new Promise(r => setTimeout(r, 500 * (i + 1))); } } };

// at = the current address: moving to another page clears the error. small = a part of a page, which is simply left out.
export class Safe extends Component {
  state = { err: null };
  static getDerivedStateFromError(err) { return { err }; }
  componentDidCatch(err) { console.error('AnimeLive page error:', err); if (LOAD.test(String(err?.message || err))) reloadOnce(); }
  componentDidUpdate(p) { if (this.state.err && p.at !== this.props.at) this.setState({ err: null }); }
  render() {
    if (!this.state.err) return this.props.children;
    if (this.props.small) return null;
    return (<section className="oops" role="alert"><h1>This page didn&rsquo;t load properly</h1><p className="mut">Something went wrong on our side. The rest of the site still works.</p>
      <p><button className="btn p" onClick={() => location.reload()}>Try again</button> <a className="btn" href="/">Go to Home</a></p></section>);
  }
}

// Google Translate and some extensions move text around inside the page. React then can't find the pieces it wants to
// remove and would crash, so in that case the step is skipped instead.
export function guardDom() {
  const rm = Node.prototype.removeChild, ins = Node.prototype.insertBefore;
  Node.prototype.removeChild = function (c) { return c && c.parentNode !== this ? c : rm.call(this, c); };
  Node.prototype.insertBefore = function (n, ref) { return ref && ref.parentNode !== this ? this.appendChild(n) : ins.call(this, n, ref); };
}
