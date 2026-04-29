// airtable.js

import { useState, useEffect } from 'react';
import {
    Box,
    Button,
    CircularProgress,
    Typography,
} from '@mui/material';
import axios from 'axios';

export const AirtableIntegration = ({ user, org, integrationParams, setIntegrationParams }) => {
    const [isConnected, setIsConnected] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);

    const handleConnectClick = async () => {
        try {
            setIsConnecting(true);
            const formData = new FormData();
            formData.append('user_id', user);
            formData.append('org_id', org);
            const response = await axios.post('http://localhost:8000/integrations/airtable/authorize', formData);
            const authURL = response?.data;

            const newWindow = window.open(authURL, 'Airtable Authorization', 'width=600,height=600');

            const pollTimer = window.setInterval(() => {
                if (newWindow?.closed !== false) {
                    window.clearInterval(pollTimer);
                    handleWindowClosed();
                }
            }, 200);
        } catch (e) {
            setIsConnecting(false);
            alert(e?.response?.data?.detail);
        }
    };

    const handleWindowClosed = async () => {
        try {
            const formData = new FormData();
            formData.append('user_id', user);
            formData.append('org_id', org);
            const response = await axios.post('http://localhost:8000/integrations/airtable/credentials', formData);
            const credentials = response.data;
            if (credentials) {
                setIsConnecting(false);
                setIsConnected(true);
                setIntegrationParams(prev => ({ ...prev, credentials: credentials, type: 'Airtable' }));
            }
            setIsConnecting(false);
        } catch (e) {
            setIsConnecting(false);
            alert(e?.response?.data?.detail);
        }
    };

    useEffect(() => {
        setIsConnected(integrationParams?.credentials && integrationParams?.type === 'Airtable' ? true : false);
    }, []);

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
            <Typography variant="body2" color="text.secondary">
                {isConnected
                    ? 'Successfully connected to Airtable'
                    : 'Authorize access to your Airtable account'}
            </Typography>
            <Button
                variant="contained"
                onClick={isConnected ? undefined : handleConnectClick}
                color={isConnected ? 'success' : 'primary'}
                disabled={isConnecting}
                sx={{
                    minWidth: 200,
                    py: 1.2,
                    pointerEvents: isConnected ? 'none' : 'auto',
                    cursor: isConnected ? 'default' : 'pointer',
                    boxShadow: isConnected
                        ? '0 4px 14px rgba(76, 175, 80, 0.4)'
                        : '0 4px 14px rgba(108, 99, 255, 0.4)',
                    '&:hover': {
                        boxShadow: '0 6px 20px rgba(108, 99, 255, 0.5)',
                    },
                }}
            >
                {isConnected
                    ? 'Airtable Connected'
                    : isConnecting
                    ? <CircularProgress size={22} color="inherit" />
                    : 'Connect to Airtable'}
            </Button>
        </Box>
    );
};
