import { useState } from 'react';
import {
    Box,
    Autocomplete,
    TextField,
    Typography,
    Paper,
    Container,
    Chip,
    Avatar,
} from '@mui/material';
import { AirtableIntegration } from './integrations/airtable';
import { NotionIntegration } from './integrations/notion';
import { HubspotIntegration } from './integrations/hubspot';
import { DataForm } from './data-form';

const integrationMapping = {
    'Notion': NotionIntegration,
    'Airtable': AirtableIntegration,
    'HubSpot': HubspotIntegration,
};

const integrationColors = {
    'Notion': '#000000',
    'Airtable': '#18BFFF',
    'HubSpot': '#FF7A59',
};

const integrationLetters = {
    'Notion': 'N',
    'Airtable': 'A',
    'HubSpot': 'H',
};

export const IntegrationForm = () => {
    const [integrationParams, setIntegrationParams] = useState({});
    const [user, setUser] = useState('TestUser');
    const [org, setOrg] = useState('TestOrg');
    const [currType, setCurrType] = useState(null);
    const CurrIntegration = integrationMapping[currType];

    return (
        <Box
            sx={{
                minHeight: '100vh',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                py: 6,
            }}
        >
            <Container maxWidth="sm">
                {/* Header */}
                <Box sx={{ textAlign: 'center', mb: 4 }}>
                    <Typography
                        variant="h4"
                        sx={{
                            color: '#fff',
                            mb: 1,
                            letterSpacing: '-0.5px',
                        }}
                    >
                        VectorShift
                    </Typography>
                    <Typography
                        variant="body1"
                        sx={{ color: 'rgba(255,255,255,0.8)' }}
                    >
                        Connect your integrations
                    </Typography>
                </Box>

                {/* Main Card */}
                <Paper
                    elevation={0}
                    sx={{
                        p: 4,
                        boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
                    }}
                >
                    {/* Available Integrations */}
                    <Typography variant="subtitle2" sx={{ color: 'text.secondary', mb: 1.5, fontWeight: 500 }}>
                        Available Integrations
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
                        {Object.keys(integrationMapping).map((name) => (
                            <Chip
                                key={name}
                                avatar={
                                    <Avatar sx={{ bgcolor: integrationColors[name], width: 24, height: 24, fontSize: 12 }}>
                                        {integrationLetters[name]}
                                    </Avatar>
                                }
                                label={name}
                                variant={currType === name ? 'filled' : 'outlined'}
                                color={currType === name ? 'primary' : 'default'}
                                onClick={() => setCurrType(name)}
                                sx={{
                                    fontWeight: 500,
                                    transition: 'all 0.2s ease',
                                    '&:hover': { transform: 'translateY(-1px)' },
                                }}
                            />
                        ))}
                    </Box>

                    {/* User & Org Fields */}
                    <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                        <TextField
                            label="User"
                            value={user}
                            onChange={(e) => setUser(e.target.value)}
                            size="small"
                            fullWidth
                        />
                        <TextField
                            label="Organization"
                            value={org}
                            onChange={(e) => setOrg(e.target.value)}
                            size="small"
                            fullWidth
                        />
                    </Box>

                    {/* Integration Selector */}
                    <Autocomplete
                        id="integration-type"
                        options={Object.keys(integrationMapping)}
                        value={currType}
                        renderOption={(props, option) => (
                            <Box component="li" {...props} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                <Avatar sx={{ bgcolor: integrationColors[option], width: 28, height: 28, fontSize: 13 }}>
                                    {integrationLetters[option]}
                                </Avatar>
                                <Typography variant="body2" fontWeight={500}>{option}</Typography>
                            </Box>
                        )}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="Select Integration"
                                placeholder="Choose a platform..."
                                size="small"
                            />
                        )}
                        onChange={(e, value) => setCurrType(value)}
                        sx={{ mb: 1 }}
                    />

                    {/* Integration Connect Section */}
                    {currType && (
                        <Box
                            sx={{
                                mt: 3,
                                p: 3,
                                borderRadius: 3,
                                background: 'linear-gradient(135deg, #f5f7fa 0%, #e8ecf1 100%)',
                                border: '1px solid',
                                borderColor: 'divider',
                            }}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                                <Avatar sx={{ bgcolor: integrationColors[currType], width: 32, height: 32, fontSize: 14 }}>
                                    {integrationLetters[currType]}
                                </Avatar>
                                <Typography variant="h6" sx={{ fontSize: '1rem' }}>
                                    {currType} Integration
                                </Typography>
                            </Box>
                            <CurrIntegration
                                user={user}
                                org={org}
                                integrationParams={integrationParams}
                                setIntegrationParams={setIntegrationParams}
                            />
                        </Box>
                    )}
                </Paper>

                {/* Data Section */}
                {integrationParams?.credentials && (
                    <Paper
                        elevation={0}
                        sx={{
                            mt: 3,
                            p: 4,
                            boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
                        }}
                    >
                        <Typography variant="h6" sx={{ mb: 2, fontSize: '1rem' }}>
                            Load Integration Data
                        </Typography>
                        <DataForm
                            integrationType={integrationParams?.type}
                            credentials={integrationParams?.credentials}
                        />
                    </Paper>
                )}

                {/* Footer */}
                <Typography
                    variant="caption"
                    sx={{
                        display: 'block',
                        textAlign: 'center',
                        mt: 4,
                        color: 'rgba(255,255,255,0.5)',
                    }}
                >
                    VectorShift Integrations Assessment
                </Typography>
            </Container>
        </Box>
    );
};
