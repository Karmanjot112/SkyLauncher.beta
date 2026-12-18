
import { useEffect, useState } from 'react';

import {
  Home,
  Library,
  Gamepad2,
  FolderOpen,
  Download,
  Settings,
  Sparkles,
  Plus,
  ChevronRight,
  RefreshCw,
  Monitor,
  Cpu,
  X
} from 'lucide-react';

type Page =
  | 'Home'
  | 'Library'
  | 'Installations'
  | 'Import'
  | 'Downloads'
  | 'Settings'
  | 'Sky Premium';

const pages: Page[] = [
  'Home',
  'Library',
  'Installations',
  'Import',
  'Downloads',
  'Settings',
  'Sky Premium'
];

const icons: Record<Page, any> = {
  Home,
  Library,
  Installations: Gamepad2,
  Import: FolderOpen,
  Downloads: Download,
  Settings,
  'Sky Premium': Sparkles
};

export default function App() {
  const [page, setPage] = useState<Page>('Home');
  const [profiles, setProfiles] = useState<any[]>([]);
  const [version, setVersion] = useState('0.1.0');
  const [done, setDone] = useState(true);

  const [items, setItems] = useState<any[]>([]);
  const [launchers, setLaunchers] = useState<any[]>([]);
  const [java, setJava] = useState<any[]>([]);
  const [selected, setSelected] = useState<string[]>([]);

  const [notice, setNotice] = useState('');
  const [name, setName] = useState('');
  const [modal, setModal] = useState(false);
  const [busy, setBusy] = useState(false);

  // Refresh local application data
  async function refresh() {
    setProfiles(await window.sky.profiles.list());
    setVersion(await window.sky.appVersion());

    setDone(
      (await window.sky.settings.get('setupCompleted')) === 'true'
    );
  }

  useEffect(() => {
    void refresh().catch((error) => {
      setNotice(String(error));
    });
  }, []);

  // Detect installed launchers, Java and importable data
  async function scan() {
    setBusy(true);

    try {
      const [l, j, i] = await Promise.all([
        window.sky.detectLaunchers(),
        window.sky.detectJava(),
        window.sky.scanImport()
      ]);

      setLaunchers(l);
      setJava(j);
      setItems(i);

      setSelected(
        i.filter((item: any) => item.eligible).map((item: any) => item.id)
      );
    } catch (error) {
      setNotice(String(error));
    } finally {
      setBusy(false);
    }
  }

  // Complete first-launch setup
  async function finish(choice: string) {
    try {
      await window.sky.settings.set('setupCompleted', 'true');
      await window.sky.settings.set('setupChoice', choice);

      setDone(true);

      if (choice === 'import') {
        setPage('Import');
        await scan();
      }
    } catch (error) {
      setNotice(String(error));
    }
  }

  // Create a local profile
  async function create() {
    try {
      await window.sky.profiles.create(name.trim());

      setName('');
      setModal(false);

      await refresh();

      setNotice('Profile created.');
    } catch (error) {
      setNotice(String(error));
    }
  }

  // Delete a local profile
  async function remove(id: string) {
    try {
      await window.sky.profiles.delete(id);
      await refresh();
    } catch (error) {
      setNotice(String(error));
    }
  }

  // First-launch welcome screen
  if (!done) {
    return (
      <div className="welcome">
        <div className="welcomeCard">
          <div className="logo">S</div>

          <small>WELCOME TO SKYLAUNCHER</small>

          <h1>
            Your Minecraft.
            <br />
            <em>Your Sky.</em>
          </h1>

          <p>
            Bring your Minecraft setup together in one place.
          </p>

          <button
            className="primary wide"
            onClick={() => void finish('import')}
          >
            Import existing data <ChevronRight />
          </button>

          <button
            className="secondary wide"
            onClick={() => void finish('fresh')}
          >
            Start fresh
          </button>

          <button
            className="link"
            onClick={() => void finish('skip')}
          >
            Skip for now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="shell">
      <aside>
        <div className="brand">
          <div className="logo smallLogo">S</div>

          <div>
            <b>
              SKY<span>LAUNCHER</span>
            </b>

            <small>YOUR MINECRAFT. YOUR SKY.</small>
          </div>
        </div>

        <label>WORKSPACE</label>

        {pages.map((p) => {
          const Icon = icons[p];

          return (
            <button
              className={page === p ? 'nav active' : 'nav'}
              key={p}
              onClick={() => {
                setPage(p);

                if (p === 'Import') {
                  void scan();
                }
              }}
            >
              <Icon size={17} />
              {p}
            </button>
          );
        })}

        <div className="asideBottom">
          ● Local workspace <span>BETA</span>
        </div>
      </aside>

      <main>
        <header>
          <span>
            SkyLauncher　›　<b>{page}</b>
          </span>

          <span>v{version}　 ◉</span>
        </header>

        <section>
          {notice && (
            <div className="notice">
              {notice}

              <button onClick={() => setNotice('')}>
                <X size={15} />
              </button>
            </div>
          )}

          {/* HOME */}
          {page === 'Home' && (
            <>
              <div className="hero">
                <small>✦ THE NEXT GENERATION LAUNCHER</small>

                <h1>
                  Ready for your
                  <br />
                  <em>next adventure?</em>
                </h1>

                <p>
                  Your Minecraft worlds, profiles, and tools —
                  together in one place.
                </p>

                <button
                  className="primary"
                  onClick={() => setPage('Installations')}
                >
                  Manage installations <ChevronRight size={16} />
                </button>
              </div>

              <h2>Overview</h2>

              <div className="stats">
                <Card
                  label="Profiles"
                  value={String(profiles.length)}
                  hint="Saved locally"
                />

                <Card
                  label="Java runtimes"
                  value="—"
                  hint="Scan in Settings"
                />

                <Card
                  label="Playtime"
                  value="0h"
                  hint="Tracking starts with launch support"
                />
              </div>

              <div className="panel">
                <h3>Your profiles</h3>

                {profiles.map((p) => (
                  <div className="row" key={p.id}>
                    <Gamepad2 />
                    <b>{p.name}</b>
                    <span>
                      {p.version} · {p.loader}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* LIBRARY */}
          {page === 'Library' && (
            <>
              <Title
                title="Your Library"
                sub="Manage your saved Minecraft profiles."
                action={
                  <button
                    className="primary"
                    onClick={() => setModal(true)}
                  >
                    <Plus size={16} /> New profile
                  </button>
                }
              />

              <div className="panel">
                {profiles.map((p) => (
                  <div className="row" key={p.id}>
                    <Gamepad2 />
                    <b>{p.name}</b>

                    <span>
                      {p.version} · {p.loader}
                    </span>

                    <button
                      className="delete"
                      onClick={() => void remove(p.id)}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* IMPORT */}
          {page === 'Import' && (
            <>
              <Title
                title="Import existing data"
                sub="Review detected launchers and Minecraft data before copying."
                action={
                  <button
                    className="primary"
                    onClick={() => void scan()}
                    disabled={busy}
                  >
                    <RefreshCw size={15} />
                    {busy ? 'Scanning' : 'Scan again'}
                  </button>
                }
              />

              <div className="panel">
                <h3>Detected launchers</h3>

                {launchers.map((l) => (
                  <div className="row" key={l.id}>
                    <Monitor />
                    <b>{l.name}</b>

                    <span>
                      {l.detected ? 'Location found' : 'Not detected'}
                    </span>
                  </div>
                ))}
              </div>

              <div className="panel">
                <h3>Import preview · strict 12-day rule</h3>

                <p>
                  Unknown last-used dates are excluded.
                  Creation/modification time is not treated as proof of gameplay.
                </p>

                {items.map((i) => (
                  <label className="row" key={i.id}>
                    <input
                      type="checkbox"
                      disabled={!i.eligible}
                      checked={selected.includes(i.id)}
                      onChange={(e) =>
                        setSelected((s) =>
                          e.target.checked
                            ? [...s, i.id]
                            : s.filter((x) => x !== i.id)
                        )
                      }
                    />

                    <b>{i.name}</b>

                    <span>
                      {i.type} · {i.reason}
                    </span>
                  </label>
                ))}

                {!items.length && (
                  <p>
                    No data folders found, or scan has not run.
                  </p>
                )}

                <button
                  className="primary"
                  disabled={!selected.length}
                  onClick={async () => {
                    try {
                      const r = await window.sky.importSelected(selected);
                      setNotice(r.message);
                    } catch (error) {
                      setNotice(String(error));
                    }
                  }}
                >
                  Import selected ({selected.length})
                </button>
              </div>
            </>
          )}

          {/* INSTALLATIONS */}
          {page === 'Installations' && (
            <>
              <Title
                title="Installations"
                sub="Minecraft versions and game environments."
              />

              <div className="panel center">
                <Gamepad2 size={30} />

                <h3>Minecraft installation engine</h3>

                <p>
                  Real version installation and launching are
                  the next core development phase.
                </p>

                <span className="tag">IN DEVELOPMENT</span>
              </div>
            </>
          )}

          {/* DOWNLOADS */}
          {page === 'Downloads' && (
            <>
              <Title
                title="Downloads"
                sub="Track launcher downloads and installation activity."
              />

              <div className="panel center">
                <Download size={30} />

                <h3>Your download queue is clear</h3>

                <p>
                  Download services will appear here as they are implemented.
                </p>
              </div>
            </>
          )}

          {/* SETTINGS */}
          {page === 'Settings' && (
            <>
              <Title
                title="Settings"
                sub="Application and system information."
              />

              <div className="panel row">
                <Cpu />

                <b>Java detection</b>

                <button
                  className="secondary"
                  onClick={async () => {
                    try {
                      setJava(await window.sky.detectJava());
                    } catch (error) {
                      setNotice(String(error));
                    }
                  }}
                >
                  Detect Java
                </button>
              </div>

              {java.map((j) => (
                <div className="panel row" key={j.path}>
                  <b>{j.version}</b>
                  <span>{j.path}</span>
                </div>
              ))}
            </>
          )}

          {/* SKY PREMIUM */}
          {page === 'Sky Premium' && (
            <>
              <Title
                title="Sky Premium"
                sub="Choose the SkyLauncher experience that fits your setup."
              />

              <div className="plans">
                {[
                  ['Free', '₹0', '12 profiles', 'Currently Active'],
                  ['Basic', '₹49', '18 profiles', 'Under Development'],
                  ['Standard', '₹99', '24 profiles', 'Under Development'],
                  ['Sky Premium', '₹299', '50 profiles', 'Under Development']
                ].map((x) => (
                  <div className="plan" key={x[0]}>
                    <b>{x[0]}</b>

                    <h2>
                      {x[1]}
                      <small>/month</small>
                    </h2>

                    <p>{x[2]}</p>

                    <span>{x[3]}</span>
                  </div>
                ))}
              </div>

              <p>
                Paid subscriptions and payments are not available yet.
              </p>
            </>
          )}
        </section>

        <footer>
          © SkyLauncher · Beta {version}
          <span>Windows · Minecraft Java Edition</span>
        </footer>
      </main>

      {/* CREATE PROFILE MODAL */}
      {modal && (
        <div className="overlay">
          <div className="dialog">
            <button
              className="close"
              onClick={() => setModal(false)}
            >
              ×
            </button>

            <h2>Create profile</h2>

            <input
              value={name}
              maxLength={32}
              onChange={(e) => setName(e.target.value)}
              placeholder="Profile name"
            />

            <button
              className="primary"
              disabled={!name.trim()}
              onClick={() => void create()}
            >
              Create
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// Reusable overview card
function Card({
  label,
  value,
  hint
}: {
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="stat">
      <small>{label}</small>
      <h2>{value}</h2>
      <span>{hint}</span>
    </div>
  );
}

// Reusable page title
function Title({
  title,
  sub,
  action
}: {
  title: string;
  sub: string;
  action?: any;
}) {
  return (
    <div className="title">
      <div>
        <small>SKYLAUNCHER WORKSPACE</small>
        <h1>{title}</h1>
        <p>{sub}</p>
      </div>

      {action}
    </div>
  );
}
