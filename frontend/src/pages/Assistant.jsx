import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import ReactMarkdown from 'react-markdown';
import { toast } from 'react-toastify';
import {
  Plus,
  Send,
  Mic,
  MicOff,
  Volume2,
  Pause,
  Play,
  Square,
  Copy,
  Trash2,
  Edit2,
  Check,
  X,
  Sparkles,
  FileText,
  Loader2,
} from 'lucide-react';
import { fetchDocuments } from '../features/documents/documentSlice';
import {
  createConversation,
  fetchConversations,
  fetchConversationMessages,
  renameConversation,
  deleteConversation,
  sendMessage,
  toggleSelectedDocumentId,
  clearActiveConversation,
} from '../features/chat/chatSlice';
import {
  setTranscript,
  setSelectedVoice,
  setSelectedLanguage,
  setSpeechRate,
} from '../features/voice/voiceSlice';
import { useSpeechToText } from '../hooks/useSpeechToText';
import { useTextToSpeech } from '../hooks/useTextToSpeech';
import SourceCitations from '../components/chat/SourceCitations';
import ConfirmModal from '../components/common/ConfirmModal';

const SUGGESTED_QUESTIONS = [
  'Summarize the key points from my uploaded documents.',
  'What are the main policies or requirements mentioned?',
  'Are there any deadlines, dates, or action items listed?',
];

const LANGUAGES = [
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-GB', label: 'English (UK)' },
  { code: 'en-IN', label: 'English (India)' },
  { code: 'es-ES', label: 'Spanish' },
  { code: 'fr-FR', label: 'French' },
  { code: 'de-DE', label: 'German' },
];

const Assistant = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const messagesEndRef = useRef(null);

  const { items: documents } = useSelector((state) => state.documents);
  const {
    conversations,
    activeConversation,
    selectedDocumentIds,
    loadingMessages,
    sendingMessage,
  } = useSelector((state) => state.chat);
  const { selectedVoice, selectedLanguage, speechRate, transcript } = useSelector(
    (state) => state.voice
  );

  const [editingConvId, setEditingConvId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [convToDelete, setConvToDelete] = useState(null);

  const stt = useSpeechToText();
  const tts = useTextToSpeech();

  const indexedDocuments = documents.filter((d) => d.status === 'Indexed');

  useEffect(() => {
    dispatch(fetchDocuments());
    dispatch(fetchConversations());
    return () => {
      tts.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch]);

  useEffect(() => {
    const convId = searchParams.get('conversation');
    if (convId && activeConversation?._id !== convId) {
      dispatch(fetchConversationMessages(convId));
    }
  }, [searchParams, activeConversation?._id, dispatch]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversation?.messages?.length, sendingMessage]);

  const handleNewChat = async () => {
    tts.stop();
    dispatch(clearActiveConversation());
    setSearchParams({});
    const res = await dispatch(createConversation({ documentIds: selectedDocumentIds }));
    if (createConversation.fulfilled.match(res)) {
      setSearchParams({ conversation: res.payload._id });
    }
  };

  const handleSelectConversation = (convId) => {
    tts.stop();
    setSearchParams({ conversation: convId });
    dispatch(fetchConversationMessages(convId));
  };

  const handleStartRename = (conv) => {
    setEditingConvId(conv._id);
    setEditingTitle(conv.title);
  };

  const handleSaveRename = async (convId) => {
    if (!editingTitle.trim()) return;
    await dispatch(renameConversation({ id: convId, title: editingTitle.trim() }));
    setEditingConvId(null);
  };

  const handleConfirmDelete = async () => {
    if (!convToDelete) return;
    await dispatch(deleteConversation(convToDelete._id));
    if (searchParams.get('conversation') === convToDelete._id) {
      setSearchParams({});
    }
    setConvToDelete(null);
    toast.success('Conversation deleted.');
  };

  const handleSubmitQuestion = async (e, overrideText = null) => {
    if (e) e.preventDefault();
    const questionText = (overrideText ?? transcript).trim();
    if (!questionText || sendingMessage) return;

    if (stt.isListening) {
      stt.stopListening();
    }

    let convId = activeConversation?._id;
    if (!convId) {
      const created = await dispatch(createConversation({ documentIds: selectedDocumentIds }));
      if (!createConversation.fulfilled.match(created)) {
        toast.error(created.payload || 'Could not start conversation.');
        return;
      }
      convId = created.payload._id;
      setSearchParams({ conversation: convId });
    }

    dispatch(setTranscript(''));

    const res = await dispatch(
      sendMessage({
        conversationId: convId,
        question: questionText,
        documentIds: selectedDocumentIds,
      })
    );

    if (sendMessage.rejected.match(res)) {
      toast.error(res.payload || 'Failed to generate answer.');
      dispatch(setTranscript(questionText));
    }
  };

  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Copied to clipboard');
    } catch {
      toast.error('Unable to copy text.');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[290px_1fr] gap-4 lg:h-[calc(100vh-116px)] min-h-[540px]">
      {/* Left Sidebar: Conversations & Document Filter */}
      <div className="bg-white border border-sky-100 rounded-xl p-3.5 flex flex-col overflow-hidden max-h-72 lg:max-h-none shadow-xs">
        <button
          type="button"
          onClick={handleNewChat}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-blue-950 hover:bg-blue-900 text-white text-sm font-medium transition-colors mb-3 cursor-pointer"
        >
          <Plus size={16} />
          <span>New Chat</span>
        </button>

        {/* Document Filter */}
        <div className="mb-3 pb-3 border-b border-sky-100">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              Document Scope
            </span>
            <span className="px-2 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-[11px] font-medium text-blue-950">
              {selectedDocumentIds.length === 0
                ? 'All Indexed'
                : `${selectedDocumentIds.length} selected`}
            </span>
          </div>
          {indexedDocuments.length === 0 ? (
            <div className="text-xs text-slate-500">No indexed documents available yet.</div>
          ) : (
            <div className="flex flex-col gap-1.5 max-h-32 overflow-y-auto pr-1">
              {indexedDocuments.map((doc) => (
                <label
                  key={doc._id}
                  className="flex items-center gap-2 text-xs text-blue-950 cursor-pointer truncate"
                >
                  <input
                    type="checkbox"
                    className="rounded border-sky-300 text-sky-600 focus:ring-sky-500 shrink-0"
                    checked={selectedDocumentIds.includes(doc._id)}
                    onChange={() => dispatch(toggleSelectedDocumentId(doc._id))}
                  />
                  <FileText size={13} className="text-sky-600 shrink-0" />
                  <span className="truncate" title={doc.originalName}>
                    {doc.originalName}
                  </span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Conversations List */}
        <div className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase mb-2">
          Conversations
        </div>
        <div className="flex-1 overflow-y-auto flex flex-col gap-1">
          {conversations.length === 0 ? (
            <div className="text-xs text-slate-500 py-2">No previous conversations.</div>
          ) : (
            conversations.map((conv) => {
              const isActive = activeConversation?._id === conv._id;
              return (
                <div
                  key={conv._id}
                  className={`rounded-lg px-2.5 py-2 flex items-center justify-between gap-1.5 transition-colors ${
                    isActive
                      ? 'bg-sky-100 border border-sky-200 text-blue-950'
                      : 'hover:bg-sky-50 text-slate-700'
                  }`}
                >
                  {editingConvId === conv._id ? (
                    <div className="flex items-center gap-1 w-full">
                      <input
                        type="text"
                        className="flex-1 min-w-0 rounded border border-sky-300 px-2 py-1 text-xs focus:outline-none focus:border-sky-500"
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSaveRename(conv._id)}
                        autoFocus
                      />
                      <button
                        type="button"
                        className="p-1 rounded bg-emerald-600 text-white cursor-pointer"
                        onClick={() => handleSaveRename(conv._id)}
                        aria-label="Save title"
                      >
                        <Check size={12} />
                      </button>
                      <button
                        type="button"
                        className="p-1 rounded bg-slate-200 text-slate-700 cursor-pointer"
                        onClick={() => setEditingConvId(null)}
                        aria-label="Cancel rename"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="text-left text-xs font-medium truncate flex-1 cursor-pointer"
                        onClick={() => handleSelectConversation(conv._id)}
                        title={conv.title}
                      >
                        {conv.title}
                      </button>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          className="text-slate-400 hover:text-blue-950 cursor-pointer"
                          title="Rename"
                          onClick={() => handleStartRename(conv)}
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          type="button"
                          className="text-slate-400 hover:text-red-600 cursor-pointer"
                          title="Delete"
                          onClick={() => setConvToDelete(conv)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Main Chat Panel */}
      <div className="bg-white border border-sky-100 rounded-xl flex flex-col overflow-hidden shadow-xs min-h-[500px]">
        {/* Top Voice Settings Bar */}
        <div className="px-4 py-2.5 border-b border-sky-100 bg-sky-50/70 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles size={16} className="text-sky-600 shrink-0" />
            <span className="font-semibold text-sm text-blue-950 truncate max-w-xs">
              {activeConversation?.title || 'DockMind Knowledge Assistant'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              className="rounded-lg border border-sky-200 bg-white px-2.5 py-1 text-xs text-blue-950 focus:outline-none focus:border-sky-500"
              value={selectedLanguage}
              onChange={(e) => dispatch(setSelectedLanguage(e.target.value))}
              title="Speech Language"
              aria-label="Speech Language"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>

            {tts.isSupported && tts.voices.length > 0 && (
              <select
                className="rounded-lg border border-sky-200 bg-white px-2.5 py-1 text-xs text-blue-950 max-w-44 focus:outline-none focus:border-sky-500"
                value={selectedVoice}
                onChange={(e) => dispatch(setSelectedVoice(e.target.value))}
                title="Text-to-Speech Voice"
                aria-label="Text-to-Speech Voice"
              >
                <option value="">Default Voice</option>
                {tts.voices.map((v) => (
                  <option key={v.name} value={v.name}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            )}

            <select
              className="rounded-lg border border-sky-200 bg-white px-2 py-1 text-xs text-blue-950 focus:outline-none focus:border-sky-500"
              value={speechRate}
              onChange={(e) => dispatch(setSpeechRate(Number(e.target.value)))}
              title="Playback Speed"
              aria-label="Playback Speed"
            >
              <option value={0.75}>0.75x</option>
              <option value={1}>1.0x</option>
              <option value={1.25}>1.25x</option>
              <option value={1.5}>1.5x</option>
            </select>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-5">
          {loadingMessages ? (
            <div className="h-full flex items-center justify-center text-sm text-slate-500 gap-2">
              <Loader2 size={18} className="animate-spin text-sky-600" />
              <span>Loading conversation...</span>
            </div>
          ) : !activeConversation || activeConversation.messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4">
              <div className="bg-sky-100 text-blue-950 rounded-full p-3.5 mb-3">
                <Sparkles size={28} />
              </div>
              <h2 className="text-lg font-semibold text-blue-950">
                Ask anything about your documents
              </h2>
              <p className="text-sm text-slate-500 mt-1 mb-5 max-w-md">
                Answers are grounded strictly in your uploaded PDF, DOCX, and TXT files with
                verifiable source citations. Use text or the microphone button.
              </p>

              <div className="flex flex-wrap justify-center gap-2">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleSubmitQuestion(null, q)}
                    className="px-3.5 py-1.5 rounded-full border border-sky-200 bg-sky-50/70 hover:bg-sky-100 text-xs font-medium text-blue-950 transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {activeConversation.messages.map((msg, idx) => {
                const msgId = msg._id || `msg-${idx}`;
                const isUser = msg.role === 'user';
                const isThisSpeaking = tts.isSpeaking && tts.speakingMessageId === msgId;

                return (
                  <div
                    key={msgId}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={
                        isUser
                          ? 'bg-blue-950 text-white rounded-2xl rounded-br-xs px-4 py-2.5 max-w-[78%] shadow-xs'
                          : 'bg-white text-blue-950 border border-sky-200/80 rounded-2xl rounded-bl-xs px-5 py-4 max-w-[88%] shadow-xs'
                      }
                    >
                      {!isUser && (
                        <div className="flex items-center gap-2 mb-2.5 pb-2 border-b border-sky-100">
                          <div className="w-6 h-6 rounded-md bg-blue-950 text-sky-300 flex items-center justify-center shrink-0">
                            <Sparkles size={13} />
                          </div>
                          <span className="text-xs font-semibold text-blue-950">DockMind AI</span>
                        </div>
                      )}

                      {isUser ? (
                        <div className="whitespace-pre-wrap text-sm leading-relaxed">
                          {msg.content}
                        </div>
                      ) : (
                        <div className="text-sm leading-relaxed text-slate-800 space-y-2">
                          <ReactMarkdown
                            components={{
                              p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                              strong: ({ children }) => (
                                <strong className="font-semibold text-blue-950">{children}</strong>
                              ),
                              ul: ({ children }) => (
                                <ul className="list-disc pl-5 space-y-1 my-2">{children}</ul>
                              ),
                              ol: ({ children }) => (
                                <ol className="list-decimal pl-5 space-y-1 my-2">{children}</ol>
                              ),
                              li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                              code: ({ children }) => (
                                <code className="px-1.5 py-0.5 rounded bg-sky-50 border border-sky-200 text-blue-950 text-xs font-mono">
                                  {children}
                                </code>
                              ),
                            }}
                          >
                            {msg.content}
                          </ReactMarkdown>
                        </div>
                      )}

                      {!isUser && (
                        <>
                          <div className="flex flex-wrap items-center gap-2 mt-3 pt-2.5 border-t border-sky-100">
                            <button
                              type="button"
                              onClick={() => handleCopy(msg.content)}
                              title="Copy response"
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-sky-200 hover:bg-sky-100 text-xs font-medium text-blue-950 cursor-pointer"
                            >
                              <Copy size={12} />
                              <span>Copy</span>
                            </button>

                            {tts.isSupported && (
                              <>
                                {!isThisSpeaking ? (
                                  <button
                                    type="button"
                                    onClick={() => tts.speak(msgId, msg.content)}
                                    title="Listen to response"
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-sky-200 hover:bg-sky-100 text-xs font-medium text-blue-950 cursor-pointer"
                                  >
                                    <Volume2 size={12} />
                                    <span>Listen</span>
                                  </button>
                                ) : (
                                  <>
                                    {tts.isPaused ? (
                                      <button
                                        type="button"
                                        onClick={tts.resume}
                                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-950 text-white text-xs font-medium cursor-pointer"
                                      >
                                        <Play size={12} />
                                        <span>Resume</span>
                                      </button>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={tts.pause}
                                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500 text-white text-xs font-medium cursor-pointer"
                                      >
                                        <Pause size={12} />
                                        <span>Pause</span>
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={tts.stop}
                                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-red-300 bg-white text-red-600 text-xs font-medium cursor-pointer"
                                    >
                                      <Square size={11} />
                                      <span>Stop</span>
                                    </button>
                                  </>
                                )}
                              </>
                            )}
                          </div>

                          <SourceCitations sources={msg.sources} />
                        </>
                      )}
                    </div>
                  </div>
                );
              })}

              {sendingMessage && (
                <div className="flex justify-start">
                  <div className="bg-sky-50 border border-sky-100 rounded-2xl rounded-bl-xs px-4 py-2.5 text-xs text-slate-600 flex items-center gap-2">
                    <Loader2 size={14} className="animate-spin text-sky-600" />
                    <span>Searching documents and generating grounded answer...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Voice Status & Input Bar */}
        <div className="p-3.5 border-t border-sky-100 bg-white">
          {(stt.isListening || stt.sttError) && (
            <div className="mb-2 flex items-center justify-between text-xs">
              {stt.isListening && (
                <span className="text-red-600 font-medium flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[11px] animate-pulse">
                    Listening
                  </span>
                  Speak your question clearly... You can edit the text before sending.
                </span>
              )}
              {stt.sttError && <span className="text-red-600">{stt.sttError}</span>}
            </div>
          )}

          <form onSubmit={handleSubmitQuestion} className="flex items-center gap-2">
            <button
              type="button"
              onClick={stt.startListening}
              disabled={!stt.isSupported || sendingMessage}
              title={
                !stt.isSupported
                  ? 'Speech-to-Text not supported in this browser'
                  : stt.isListening
                  ? 'Stop listening'
                  : 'Speak your question'
              }
              className={`p-2.5 rounded-full shrink-0 transition-colors cursor-pointer ${
                stt.isListening
                  ? 'bg-red-600 text-white animate-pulse'
                  : 'border border-sky-200 bg-sky-50 hover:bg-sky-100 text-blue-950'
              }`}
              aria-label="Toggle microphone"
            >
              {stt.isListening ? <MicOff size={18} /> : <Mic size={18} />}
            </button>

            <input
              type="text"
              className="flex-1 rounded-lg border border-sky-200 bg-white px-3.5 py-2 text-sm text-blue-950 placeholder-slate-400 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
              placeholder="Ask a question about your uploaded documents..."
              value={transcript}
              onChange={(e) => dispatch(setTranscript(e.target.value))}
              disabled={sendingMessage}
            />

            <button
              type="submit"
              disabled={!transcript.trim() || sendingMessage}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-950 hover:bg-blue-900 disabled:opacity-50 text-white text-sm font-medium transition-colors cursor-pointer"
            >
              <Send size={16} />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </div>

      <ConfirmModal
        show={Boolean(convToDelete)}
        title="Delete Conversation"
        message={`Delete "${convToDelete?.title}"? This action cannot be undone.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConvToDelete(null)}
      />
    </div>
  );
};

export default Assistant;
