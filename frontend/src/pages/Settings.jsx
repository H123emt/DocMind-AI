import { useDispatch, useSelector } from 'react-redux';
import { Volume2, User } from 'lucide-react';
import {
  setSelectedVoice,
  setSelectedLanguage,
  setSpeechRate,
} from '../features/voice/voiceSlice';
import { useTextToSpeech } from '../hooks/useTextToSpeech';

const Settings = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { selectedVoice, selectedLanguage, speechRate } = useSelector((state) => state.voice);
  const tts = useTextToSpeech();

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-blue-950">Settings</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage your account profile and browser voice assistant preferences.
        </p>
      </div>

      <div className="bg-white border border-sky-100 rounded-xl p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <User size={18} className="text-sky-600" />
          <h2 className="text-base font-semibold text-blue-950">Account Profile</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="block text-slate-500 mb-1">Full Name</label>
            <input
              type="text"
              className="w-full rounded-lg border border-sky-100 bg-sky-50/60 px-3 py-2 text-blue-950"
              value={user?.name || ''}
              disabled
            />
          </div>
          <div>
            <label className="block text-slate-500 mb-1">Email</label>
            <input
              type="text"
              className="w-full rounded-lg border border-sky-100 bg-sky-50/60 px-3 py-2 text-blue-950"
              value={user?.email || ''}
              disabled
            />
          </div>
        </div>
      </div>

      <div className="bg-white border border-sky-100 rounded-xl p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Volume2 size={18} className="text-sky-600" />
          <h2 className="text-base font-semibold text-blue-950">Voice &amp; Speech Preferences</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="block text-slate-500 mb-1">Speech Recognition Language</label>
            <select
              className="w-full rounded-lg border border-sky-200 bg-white px-3 py-2 text-blue-950 focus:outline-none focus:border-sky-500"
              value={selectedLanguage}
              onChange={(e) => dispatch(setSelectedLanguage(e.target.value))}
            >
              <option value="en-US">English (US)</option>
              <option value="en-GB">English (UK)</option>
              <option value="en-IN">English (India)</option>
              <option value="es-ES">Spanish</option>
              <option value="fr-FR">French</option>
              <option value="de-DE">German</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-500 mb-1">Playback Speed ({speechRate}x)</label>
            <input
              type="range"
              className="w-full mt-2 accent-blue-950"
              min="0.5"
              max="2"
              step="0.25"
              value={speechRate}
              onChange={(e) => dispatch(setSpeechRate(Number(e.target.value)))}
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-slate-500 mb-1">Browser Text-to-Speech Voice</label>
            {tts.isSupported ? (
              <select
                className="w-full rounded-lg border border-sky-200 bg-white px-3 py-2 text-blue-950 focus:outline-none focus:border-sky-500"
                value={selectedVoice}
                onChange={(e) => dispatch(setSelectedVoice(e.target.value))}
              >
                <option value="">System Default Voice</option>
                {tts.voices.map((v) => (
                  <option key={v.name} value={v.name}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            ) : (
              <div className="text-slate-500">
                SpeechSynthesis is not supported in this browser.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
