export default function DashboardCustomStyles() {
    return (
        <style>
            {`
                    .btn-danger-hover:hover {
                        background-color: #dc3546a9;
                        color: white !important;
                        font-weight: bold;
                    }
                    ::-webkit-scrollbar {
                        width: 8px;
                        height: 8px;
                    }
        
                    ::-webkit-scrollbar-track {
                        background: rgba(0, 0, 0, 0.05);
                    }
        
                    ::-webkit-scrollbar-thumb {
                        background: #0d6efd; /* Bootstrap Primary Blue */
                        border-radius: 10px;
                    }
        
                    ::-webkit-scrollbar-thumb:hover {
                        background: #0b5ed7; /* Darker Blue */
                    }
        
            `}
        </style >
    )
}