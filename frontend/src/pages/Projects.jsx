import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchProjects } from '../store/slices/projectSlice';
import { FiPlus, FiFolder, FiUsers, FiClock } from 'react-icons/fi';
import toast from 'react-hot-toast';
import CreateProjectModal from '../components/CreateProjectModal';

const ProjectCard = ({ project }) => {
    // ... [existing ProjectCard code]
    return (
        <Link to={`/dashboard/projects/${project._id}`} className="card p-5 hover:shadow-lg transition-shadow duration-300 block">
            <div className="flex justify-between items-start mb-3">
                <h3 className="text-lg font-semibold text-gray-900 truncate pr-2">{project.title}</h3>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    project.status === 'Active' ? 'bg-green-100 text-green-800' :
                    project.status === 'Completed' ? 'bg-blue-100 text-blue-800' :
                    'bg-gray-100 text-gray-800'
                }`}>
                    {project.status}
                </span>
            </div>
            <p className="text-sm text-gray-500 mb-4 line-clamp-2 min-h-[2.5rem]">
                {project.description || 'No description provided.'}
            </p>
            <div className="flex items-center justify-between text-xs text-gray-500 border-t border-gray-100 pt-3">
                <div className="flex items-center">
                    <FiUsers className="mr-1" />
                    <span>{project.collaborators?.length || 0} Members</span>
                </div>
                <div className="flex items-center">
                    <FiClock className="mr-1" />
                    <span>{new Date(project.updatedAt).toLocaleDateString()}</span>
                </div>
            </div>
        </Link>
    );
};

const Projects = () => {
    const dispatch = useDispatch();
    const { ownedProjects, joinedProjects, isLoading, isError, message } = useSelector((state) => state.projects);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        dispatch(fetchProjects());
    }, [dispatch]);

    useEffect(() => {
        if (isError) {
            toast.error(message);
        }
    }, [isError, message]);

    return (
        <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <h1 className="page-title mb-0">Projects</h1>
                <button 
                    onClick={() => setIsModalOpen(true)}
                    className="btn-primary flex items-center shrink-0"
                >
                    <FiPlus className="mr-2" /> New Project
                </button>
            </div>

            {isLoading ? (
                <div className="flex justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                </div>
            ) : (
                <>
                    <div className="mb-10">
                        <div className="flex items-center mb-4">
                            <h2 className="text-xl font-semibold text-gray-800">My Projects</h2>
                            <span className="ml-3 bg-gray-100 text-gray-600 py-0.5 px-2.5 rounded-full text-xs font-medium">
                                {ownedProjects.length}
                            </span>
                        </div>
                        {ownedProjects.length === 0 ? (
                            <div className="bg-white rounded-xl border border-dashed border-gray-300 p-8 text-center flex flex-col items-center">
                                <div className="bg-gray-50 p-3 rounded-full mb-3">
                                    <FiFolder className="text-3xl text-gray-400" />
                                </div>
                                <h3 className="text-gray-900 font-medium mb-1">No projects yet</h3>
                                <p className="text-sm text-gray-500 mb-4">Get started by creating your first project.</p>
                                <button className="btn-secondary text-sm">Create Project</button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                                {ownedProjects.map(project => (
                                    <ProjectCard key={project._id} project={project} />
                                ))}
                            </div>
                        )}
                    </div>

                    <div>
                        <div className="flex items-center mb-4">
                            <h2 className="text-xl font-semibold text-gray-800">Joined Projects</h2>
                            <span className="ml-3 bg-gray-100 text-gray-600 py-0.5 px-2.5 rounded-full text-xs font-medium">
                                {joinedProjects.length}
                            </span>
                        </div>
                        {joinedProjects.length === 0 ? (
                            <div className="bg-white rounded-xl border border-dashed border-gray-300 p-8 text-center flex flex-col items-center">
                                <div className="bg-gray-50 p-3 rounded-full mb-3">
                                    <FiUsers className="text-3xl text-gray-400" />
                                </div>
                                <h3 className="text-gray-900 font-medium mb-1">No joined projects</h3>
                                <p className="text-sm text-gray-500">When you are invited to a project, it will appear here.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                                {joinedProjects.map(project => (
                                    <ProjectCard key={project._id} project={project} />
                                ))}
                            </div>
                        )}
                    </div>
                </>
            )}
            
            <CreateProjectModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
            />
        </div>
    );
};

export default Projects;
