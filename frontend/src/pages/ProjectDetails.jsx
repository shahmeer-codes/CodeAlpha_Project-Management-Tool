import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProjectById } from '../store/slices/projectSlice';
import { FiUsers, FiClock, FiSettings, FiSend, FiPlus, FiMessageSquare } from 'react-icons/fi';
import toast from 'react-hot-toast';
import io from 'socket.io-client';
import api from '../api/axios';
import CreateTaskModal from '../components/CreateTaskModal';

const ProjectDetails = () => {
    const { id } = useParams();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { currentProject, isLoading } = useSelector((state) => state.projects);
    const { user } = useSelector((state) => state.auth);

    const [activeTab, setActiveTab] = useState('tasks');
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [socket, setSocket] = useState(null);
    const [inviteEmail, setInviteEmail] = useState('');
    const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        dispatch(fetchProjectById(id)).then(res => {
            if (res.error) {
                navigate('/dashboard/projects');
                toast.error('Project not found or access denied');
            }
        });
    }, [dispatch, id, navigate]);

    useEffect(() => {
        // Socket.io connection for chat
        const newSocket = io('http://localhost:5000', {
            withCredentials: true
        });
        setSocket(newSocket);

        newSocket.emit('join_project', id);

        newSocket.on('receive_message', (messageData) => {
            setMessages((prev) => [...prev, messageData]);
        });

        // Fetch initial chat history
        const fetchChat = async () => {
            try {
                const res = await api.get(`/chat/${id}`);
                setMessages(res.data);
            } catch (error) {
                console.error('Failed to load chat');
            }
        };
        fetchChat();

        return () => {
            newSocket.emit('leave_project', id);
            newSocket.disconnect();
        };
    }, [id]);

    useEffect(() => {
        // Scroll to bottom of chat
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !socket) return;

        const messageData = {
            project: id,
            sender: {
                _id: user._id,
                name: user.name,
                avatar: user.avatar
            },
            message: newMessage,
            createdAt: new Date().toISOString()
        };

        // Emit via socket
        socket.emit('send_message', messageData);
        setNewMessage('');
    };

    const handleInvite = async (e) => {
        e.preventDefault();
        if(!inviteEmail) return;
        try {
            await api.post('/collaboration/send', { projectId: id, email: inviteEmail, message: "Please join my project" });
            toast.success('Invitation sent!');
            setInviteEmail('');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to send invite');
        }
    };

    if (isLoading || !currentProject) {
        return (
            <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    const isOwner = currentProject.owner._id === user._id;

    return (
        <div className="h-full flex flex-col">
            {/* Project Header */}
            <div className="bg-white rounded-xl shadow-soft p-6 border border-gray-100 mb-6 shrink-0">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 mb-2">{currentProject.title}</h1>
                        <p className="text-gray-500 max-w-3xl">{currentProject.description || 'No description provided.'}</p>
                    </div>
                    <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                        currentProject.status === 'Active' ? 'bg-green-100 text-green-800' :
                        currentProject.status === 'Completed' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                    }`}>
                        {currentProject.status}
                    </span>
                </div>
                
                <div className="flex flex-wrap items-center gap-6 text-sm text-gray-500 border-t border-gray-100 pt-4 mt-4">
                    <div className="flex items-center">
                        <FiUsers className="mr-2" />
                        <span className="font-medium">Owner: </span>
                        <span className="ml-1">{currentProject.owner.name}</span>
                    </div>
                    <div className="flex items-center">
                        <FiClock className="mr-2" />
                        <span className="font-medium">Created: </span>
                        <span className="ml-1">{new Date(currentProject.createdAt).toLocaleDateString()}</span>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-200 mb-6 shrink-0">
                <button
                    onClick={() => setActiveTab('tasks')}
                    className={`pb-3 px-4 font-medium text-sm transition-colors border-b-2 ${
                        activeTab === 'tasks' ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                >
                    Tasks
                </button>
                <button
                    onClick={() => setActiveTab('chat')}
                    className={`pb-3 px-4 font-medium text-sm transition-colors border-b-2 flex items-center ${
                        activeTab === 'chat' ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                >
                    <FiMessageSquare className="mr-2" /> Team Chat
                </button>
                <button
                    onClick={() => setActiveTab('members')}
                    className={`pb-3 px-4 font-medium text-sm transition-colors border-b-2 ${
                        activeTab === 'members' ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                >
                    Members
                </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-hidden">
                {activeTab === 'tasks' && (
                    <div className="h-full overflow-y-auto">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-lg font-semibold text-gray-900">Project Tasks</h2>
                            {isOwner && (
                                <button 
                                    onClick={() => setIsTaskModalOpen(true)}
                                    className="btn-primary flex items-center text-sm py-1.5 px-3"
                                >
                                    <FiPlus className="mr-1" /> Add Task
                                </button>
                            )}
                        </div>
                        {currentProject.tasks.length === 0 ? (
                            <div className="bg-white rounded-xl border border-dashed border-gray-300 p-8 text-center">
                                <p className="text-gray-500">No tasks have been created for this project yet.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {/* Map tasks here */}
                                {currentProject.tasks.map(task => (
                                    <div key={task._id} className="card p-4">
                                        <h4 className="font-semibold">{task.title}</h4>
                                        <p className="text-sm text-gray-500 mt-1">{task.status}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'chat' && (
                    <div className="bg-white rounded-xl shadow-soft border border-gray-100 flex flex-col h-full max-h-[600px]">
                        <div className="p-4 border-b border-gray-100 bg-gray-50 rounded-t-xl shrink-0">
                            <h3 className="font-semibold text-gray-800 flex items-center">
                                <span className="w-2 h-2 rounded-full bg-green-500 mr-2"></span>
                                Team Chat Room
                            </h3>
                        </div>
                        
                        <div className="flex-1 p-4 overflow-y-auto space-y-4">
                            {messages.length === 0 ? (
                                <div className="text-center text-gray-500 my-8">No messages yet. Start the conversation!</div>
                            ) : (
                                messages.map((msg, idx) => {
                                    const isMe = msg.sender._id === user._id;
                                    return (
                                        <div key={idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                            <div className={`max-w-[70%] rounded-lg px-4 py-2 ${
                                                isMe ? 'bg-primary-500 text-white rounded-br-none' : 'bg-gray-100 text-gray-800 rounded-bl-none'
                                            }`}>
                                                {!isMe && <div className="text-xs font-semibold text-primary-600 mb-1">{msg.sender.name}</div>}
                                                <div className="text-sm">{msg.message}</div>
                                                <div className={`text-[10px] mt-1 text-right ${isMe ? 'text-primary-100' : 'text-gray-400'}`}>
                                                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        <div className="p-4 border-t border-gray-100 shrink-0">
                            <form onSubmit={handleSendMessage} className="flex space-x-2">
                                <input
                                    type="text"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    className="input-field flex-1"
                                    placeholder="Type your message..."
                                />
                                <button type="submit" className="btn-primary px-4 py-2 flex items-center justify-center">
                                    <FiSend />
                                </button>
                            </form>
                        </div>
                    </div>
                )}

                {activeTab === 'members' && (
                    <div className="h-full overflow-y-auto">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-lg font-semibold text-gray-900">Project Members</h2>
                        </div>
                        
                        {isOwner && (
                            <form onSubmit={handleInvite} className="mb-6 bg-white p-4 rounded-xl border border-gray-100 flex gap-3">
                                <input
                                    type="email"
                                    value={inviteEmail}
                                    onChange={(e) => setInviteEmail(e.target.value)}
                                    className="input-field flex-1"
                                    placeholder="Invite member by email..."
                                    required
                                />
                                <button type="submit" className="btn-primary whitespace-nowrap">
                                    Send Invite
                                </button>
                            </form>
                        )}

                        <div className="bg-white rounded-xl shadow-soft border border-gray-100 overflow-hidden">
                            <ul className="divide-y divide-gray-100">
                                <li className="p-4 flex items-center justify-between hover:bg-gray-50">
                                    <div className="flex items-center">
                                        <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-bold">
                                            {currentProject.owner.name.charAt(0)}
                                        </div>
                                        <div className="ml-3">
                                            <p className="text-sm font-medium text-gray-900">{currentProject.owner.name} <span className="text-xs text-primary-600 bg-primary-50 px-2 py-0.5 rounded ml-2">Owner</span></p>
                                            <p className="text-xs text-gray-500">{currentProject.owner.email}</p>
                                        </div>
                                    </div>
                                </li>
                                {currentProject.collaborators.map(member => (
                                    <li key={member._id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                                        <div className="flex items-center">
                                            <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-700 font-bold">
                                                {member.name.charAt(0)}
                                            </div>
                                            <div className="ml-3">
                                                <p className="text-sm font-medium text-gray-900">{member.name}</p>
                                                <p className="text-xs text-gray-500">{member.email}</p>
                                            </div>
                                        </div>
                                        {isOwner && (
                                            <button className="text-red-500 hover:text-red-700 text-sm font-medium">Remove</button>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                )}
            </div>

            <CreateTaskModal 
                isOpen={isTaskModalOpen} 
                onClose={() => setIsTaskModalOpen(false)} 
                projectId={id}
                projectMembers={[currentProject.owner, ...currentProject.collaborators]}
                onTaskCreated={(newTask) => {
                    dispatch(fetchProjectById(id));
                }}
            />
        </div>
    );
};

export default ProjectDetails;
