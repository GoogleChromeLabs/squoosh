import type { FileDropEvent } from 'file-drop-element';
import type SnackBarElement from 'shared/custom-els/snack-bar';
import type { SnackOptions } from 'shared/custom-els/snack-bar';

import { h, Component } from 'preact';

import { linkRef } from 'shared/prerendered-app/util';
import * as style from './style.css';
import 'add-css:./style.css';
import 'file-drop-element';
import 'shared/custom-els/snack-bar';
import Intro from 'shared/prerendered-app/Intro';
import 'shared/custom-els/loading-spinner';

const ROUTE_EDITOR = '/editor';

const compressPromise = import('client/lazy-app/Compress');
const swBridgePromise = import('client/lazy-app/sw-bridge');

function back() {
  window.history.back();
}

function removeImageParam() {
  const url = new URL(location.href);
  if (!url.searchParams.has('image')) return;
  url.searchParams.delete('image');
  history.replaceState(history.state, '', url.href);
}

interface Props {}

interface State {
  awaitingShareTarget: boolean;
  file?: File;
  isEditorOpen: Boolean;
  Compress?: typeof import('client/lazy-app/Compress').default;
}

export default class App extends Component<Props, State> {
  private imageRequest?: AbortController;

  state: State = {
    awaitingShareTarget: new URL(location.href).searchParams.has(
      'share-target',
    ),
    isEditorOpen: false,
    file: undefined,
    Compress: undefined,
  };

  snackbar?: SnackBarElement;

  constructor() {
    super();

    compressPromise
      .then((module) => {
        this.setState({ Compress: module.default });
      })
      .catch(() => {
        this.showSnack('Failed to load app');
      });

    swBridgePromise.then(async ({ offliner, getSharedImage }) => {
      offliner(this.showSnack);
      if (!this.state.awaitingShareTarget) return;
      const file = await getSharedImage();
      // Remove the ?share-target from the URL
      history.replaceState('', '', '/');
      this.openEditor();
      this.setState({ file, awaitingShareTarget: false });
    });

    // Since iOS 10, Apple tries to prevent disabling pinch-zoom. This is great in theory, but
    // really breaks things on Squoosh, as you can easily end up zooming the UI when you mean to
    // zoom the image. Once you've done this, it's really difficult to undo. Anyway, this seems to
    // prevent it.
    document.body.addEventListener('gesturestart', (event: any) => {
      event.preventDefault();
    });

    window.addEventListener('popstate', this.onPopState);
  }

  componentDidMount() {
    const image = new URL(location.href).searchParams.get('image');
    if (image !== null && !this.state.awaitingShareTarget) {
      this.loadImageFromURL(image);
    }
  }

  componentWillUnmount() {
    this.imageRequest?.abort();
    window.removeEventListener('popstate', this.onPopState);
  }

  private async loadImageFromURL(image: string) {
    const request = (this.imageRequest = new AbortController());
    try {
      const url = new URL(image);
      if (url.protocol !== 'http:' && url.protocol !== 'https:') {
        throw Error('Unsupported image URL');
      }
      const response = await fetch(url.href, {
        signal: request.signal,
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
      });
      if (!response.ok) throw Error('Image request failed');
      const blob = await response.blob();
      if (request.signal.aborted) return;
      const name = url.pathname.split('/').pop() || 'image';
      const file = new File([blob], name, { type: blob.type });
      const editorURL = new URL(location.href);
      removeImageParam();
      this.openEditor(editorURL);
      this.setState({ file });
    } catch {
      if (!request.signal.aborted) {
        this.showSnack(
          "Couldn't load the image. Check the URL and whether the host allows cross-origin requests.",
        );
      }
    }
  }

  private onFileDrop = ({ files }: FileDropEvent) => {
    if (files && files.length > 0) this.onFile(files[0]);
  };

  private onFile = (file: File) => {
    this.imageRequest?.abort();
    removeImageParam();
    this.openEditor();
    this.setState({ file });
  };

  private showSnack = (
    message: string,
    options: SnackOptions = {},
  ): Promise<string> => {
    if (!this.snackbar) throw Error('Snackbar missing');
    return this.snackbar.showSnackbar(message, options);
  };

  private onPopState = () => {
    this.imageRequest?.abort();
    this.setState({ isEditorOpen: location.pathname === ROUTE_EDITOR });
  };

  private openEditor = (editorURL = new URL(location.href)) => {
    if (this.state.isEditorOpen) return;
    // Change path, but preserve query string.
    editorURL.pathname = ROUTE_EDITOR;
    history.pushState(null, '', editorURL.href);
    this.setState({ isEditorOpen: true });
  };

  render(
    {}: Props,
    { file, isEditorOpen, Compress, awaitingShareTarget }: State,
  ) {
    const showSpinner = awaitingShareTarget || (isEditorOpen && !Compress);

    return (
      <div class={style.app}>
        <file-drop onfiledrop={this.onFileDrop} class={style.drop}>
          {showSpinner ? (
            <loading-spinner class={style.appLoader} />
          ) : isEditorOpen ? (
            Compress && (
              <Compress file={file!} showSnack={this.showSnack} onBack={back} />
            )
          ) : (
            <Intro onFile={this.onFile} showSnack={this.showSnack} />
          )}
          <snack-bar ref={linkRef(this, 'snackbar')} />
        </file-drop>
      </div>
    );
  }
}
