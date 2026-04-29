import { useState } from 'react';
import {
    Box,
    Button,
    Typography,
    CircularProgress,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    Alert,
} from '@mui/material';
import axios from 'axios';

const endpointMapping = {
    'Notion': 'notion',
    'Airtable': 'airtable',
    'HubSpot': 'hubspot',
};

export const DataForm = ({ integrationType, credentials }) => {
    const [loadedData, setLoadedData] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const endpoint = endpointMapping[integrationType];

    const handleLoad = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const formData = new FormData();
            formData.append('credentials', JSON.stringify(credentials));
            const response = await axios.post(
                `http://localhost:8000/integrations/${endpoint}/load`,
                formData
            );
            setLoadedData(response.data);
        } catch (e) {
            setError(e?.response?.data?.detail || 'Failed to load data');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Box>
            {error && (
                <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setError(null)}>
                    {error}
                </Alert>
            )}

            <Box sx={{ display: 'flex', gap: 1.5, mb: 3 }}>
                <Button
                    onClick={handleLoad}
                    variant="contained"
                    disabled={isLoading}
                    sx={{
                        flex: 1,
                        py: 1.2,
                        boxShadow: '0 4px 14px rgba(108, 99, 255, 0.4)',
                        '&:hover': {
                            boxShadow: '0 6px 20px rgba(108, 99, 255, 0.5)',
                        },
                    }}
                >
                    {isLoading ? <CircularProgress size={22} color="inherit" /> : 'Load Data'}
                </Button>
                {loadedData && (
                    <Button
                        onClick={() => setLoadedData(null)}
                        variant="outlined"
                        sx={{ px: 3 }}
                    >
                        Clear
                    </Button>
                )}
            </Box>

            {loadedData && Array.isArray(loadedData) && loadedData.length > 0 && (
                <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                        <Typography variant="subtitle2" color="text.secondary">
                            Results
                        </Typography>
                        <Chip
                            label={`${loadedData.length} items`}
                            size="small"
                            color="primary"
                            variant="outlined"
                        />
                    </Box>
                    <TableContainer
                        sx={{
                            borderRadius: 2,
                            border: '1px solid',
                            borderColor: 'divider',
                            maxHeight: 400,
                        }}
                    >
                        <Table size="small" stickyHeader>
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 600, bgcolor: '#f5f7fa' }}>Name</TableCell>
                                    <TableCell sx={{ fontWeight: 600, bgcolor: '#f5f7fa' }}>Type</TableCell>
                                    <TableCell sx={{ fontWeight: 600, bgcolor: '#f5f7fa' }}>ID</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {loadedData.map((item, index) => (
                                    <TableRow
                                        key={item.id || index}
                                        sx={{
                                            '&:last-child td': { border: 0 },
                                            '&:hover': { bgcolor: 'action.hover' },
                                            transition: 'background-color 0.15s',
                                        }}
                                    >
                                        <TableCell>
                                            <Typography variant="body2" fontWeight={500}>
                                                {item.name || 'Unnamed'}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={item.type || 'Unknown'}
                                                size="small"
                                                sx={{
                                                    fontSize: '0.7rem',
                                                    height: 22,
                                                    fontWeight: 500,
                                                }}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                                                {item.id || '-'}
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>
            )}

            {loadedData && Array.isArray(loadedData) && loadedData.length === 0 && (
                <Alert severity="info" sx={{ borderRadius: 2 }}>
                    No items found. Make sure your account has data.
                </Alert>
            )}

            {loadedData && !Array.isArray(loadedData) && (
                <Box
                    sx={{
                        p: 2,
                        borderRadius: 2,
                        bgcolor: '#f5f7fa',
                        border: '1px solid',
                        borderColor: 'divider',
                        maxHeight: 300,
                        overflow: 'auto',
                    }}
                >
                    <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.8rem', whiteSpace: 'pre-wrap' }}>
                        {JSON.stringify(loadedData, null, 2)}
                    </Typography>
                </Box>
            )}
        </Box>
    );
};
