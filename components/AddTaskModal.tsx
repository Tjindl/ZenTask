import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Modal,
    Platform,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as Haptics from 'expo-haptics';
import { tasksAPI, Task, Subtask } from '../services/api';

interface AddTaskModalProps {
    visible: boolean;
    onClose: () => void;
    onTaskCreated: (task: Task) => void;
}

const PRIORITIES = [
    { value: 'low', label: 'Low', color: '#48dbfb', icon: 'information-circle' },
    { value: 'medium', label: 'Medium', color: '#ffa502', icon: 'warning' },
    { value: 'high', label: 'High', color: '#ff6b6b', icon: 'alert-circle' },
    { value: 'urgent', label: 'Urgent', color: '#ff4757', icon: 'flash' },
];

const CATEGORIES = [
    { value: 'Work', icon: 'briefcase' },
    { value: 'Personal', icon: 'person' },
    { value: 'Shopping', icon: 'cart' },
    { value: 'Health', icon: 'fitness' },
    { value: 'Learning', icon: 'school' },
];

export default function AddTaskModal({ visible, onClose, onTaskCreated }: AddTaskModalProps) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');
    const [category, setCategory] = useState('Personal');
    const [dueDate, setDueDate] = useState<Date | null>(null);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [tags, setTags] = useState<string[]>([]);
    const [tagInput, setTagInput] = useState('');
    const [subtasks, setSubtasks] = useState<Subtask[]>([]);
    const [subtaskInput, setSubtaskInput] = useState('');
    const [loading, setLoading] = useState(false);

    const resetForm = () => {
        setTitle('');
        setDescription('');
        setPriority('medium');
        setCategory('Personal');
        setDueDate(null);
        setTags([]);
        setTagInput('');
        setSubtasks([]);
        setSubtaskInput('');
    };

    const handleAddTag = () => {
        if (tagInput.trim() && !tags.includes(tagInput.trim())) {
            setTags([...tags, tagInput.trim()]);
            setTagInput('');
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
    };

    const handleRemoveTag = (tag: string) => {
        setTags(tags.filter(t => t !== tag));
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    };

    const handleAddSubtask = () => {
        if (subtaskInput.trim()) {
            setSubtasks([...subtasks, { title: subtaskInput.trim(), completed: false }]);
            setSubtaskInput('');
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
    };

    const handleRemoveSubtask = (index: number) => {
        setSubtasks(subtasks.filter((_, i) => i !== index));
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    };

    const handleCreate = async () => {
        if (!title.trim()) {
            Alert.alert('Error', 'Please enter a task title');
            return;
        }

        setLoading(true);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

        try {
            const task = await tasksAPI.createTask({
                title: title.trim(),
                description: description.trim(),
                priority,
                category,
                dueDate: dueDate?.toISOString(),
                tags,
                subtasks,
            });

            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            onTaskCreated(task);
            resetForm();
            onClose();
        } catch (error) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            Alert.alert('Error', 'Failed to create task');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={onClose}
        >
            <View style={styles.container}>
                {/* Header */}
                <LinearGradient colors={['#667eea', '#764ba2']} style={styles.header}>
                    <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <Ionicons name="close" size={28} color="#fff" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Create New Task</Text>
                    <View style={{ width: 28 }} />
                </LinearGradient>

                <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                    {/* Title */}
                    <View style={styles.section}>
                        <Text style={styles.label}>Title *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="What needs to be done?"
                            value={title}
                            onChangeText={setTitle}
                            autoFocus
                        />
                    </View>

                    {/* Description */}
                    <View style={styles.section}>
                        <Text style={styles.label}>Description</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Add more details..."
                            value={description}
                            onChangeText={setDescription}
                            multiline
                            numberOfLines={4}
                            textAlignVertical="top"
                        />
                    </View>

                    {/* Priority */}
                    <View style={styles.section}>
                        <Text style={styles.label}>Priority</Text>
                        <View style={styles.priorityContainer}>
                            {PRIORITIES.map((p) => (
                                <TouchableOpacity
                                    key={p.value}
                                    style={[
                                        styles.priorityButton,
                                        priority === p.value && {
                                            backgroundColor: p.color,
                                            borderColor: p.color,
                                        }
                                    ]}
                                    onPress={() => {
                                        setPriority(p.value as any);
                                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                    }}
                                >
                                    <Ionicons
                                        name={p.icon as any}
                                        size={20}
                                        color={priority === p.value ? '#fff' : p.color}
                                    />
                                    <Text style={[
                                        styles.priorityText,
                                        priority === p.value && styles.priorityTextActive
                                    ]}>
                                        {p.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Category */}
                    <View style={styles.section}>
                        <Text style={styles.label}>Category</Text>
                        <View style={styles.categoryContainer}>
                            {CATEGORIES.map((c) => (
                                <TouchableOpacity
                                    key={c.value}
                                    style={[
                                        styles.categoryButton,
                                        category === c.value && styles.categoryButtonActive
                                    ]}
                                    onPress={() => {
                                        setCategory(c.value);
                                        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                                    }}
                                >
                                    <Ionicons
                                        name={c.icon as any}
                                        size={20}
                                        color={category === c.value ? '#fff' : '#667eea'}
                                    />
                                    <Text style={[
                                        styles.categoryText,
                                        category === c.value && styles.categoryTextActive
                                    ]}>
                                        {c.value}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Due Date */}
                    <View style={styles.section}>
                        <Text style={styles.label}>Due Date</Text>
                        <TouchableOpacity
                            style={styles.dateButton}
                            onPress={() => setShowDatePicker(true)}
                        >
                            <Ionicons name="calendar-outline" size={20} color="#667eea" />
                            <Text style={styles.dateButtonText}>
                                {dueDate ? dueDate.toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric'
                                }) : 'Set due date'}
                            </Text>
                            {dueDate && (
                                <TouchableOpacity
                                    onPress={() => setDueDate(null)}
                                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                >
                                    <Ionicons name="close-circle" size={20} color="#999" />
                                </TouchableOpacity>
                            )}
                        </TouchableOpacity>
                    </View>

                    {showDatePicker && (
                        <DateTimePicker
                            value={dueDate || new Date()}
                            mode="date"
                            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                            onChange={(event, selectedDate) => {
                                setShowDatePicker(Platform.OS === 'ios');
                                if (selectedDate) {
                                    setDueDate(selectedDate);
                                }
                            }}
                            minimumDate={new Date()}
                        />
                    )}

                    {/* Tags */}
                    <View style={styles.section}>
                        <Text style={styles.label}>Tags</Text>
                        <View style={styles.tagInputContainer}>
                            <TextInput
                                style={styles.tagInput}
                                placeholder="Add a tag..."
                                value={tagInput}
                                onChangeText={setTagInput}
                                onSubmitEditing={handleAddTag}
                            />
                            <TouchableOpacity onPress={handleAddTag} style={styles.addButton}>
                                <Ionicons name="add-circle" size={24} color="#667eea" />
                            </TouchableOpacity>
                        </View>
                        {tags.length > 0 && (
                            <View style={styles.tagsContainer}>
                                {tags.map((tag, index) => (
                                    <View key={index} style={styles.tag}>
                                        <Text style={styles.tagText}>#{tag}</Text>
                                        <TouchableOpacity onPress={() => handleRemoveTag(tag)}>
                                            <Ionicons name="close" size={16} color="#667eea" />
                                        </TouchableOpacity>
                                    </View>
                                ))}
                            </View>
                        )}
                    </View>

                    {/* Subtasks */}
                    <View style={styles.section}>
                        <Text style={styles.label}>Subtasks</Text>
                        <View style={styles.tagInputContainer}>
                            <TextInput
                                style={styles.tagInput}
                                placeholder="Add a subtask..."
                                value={subtaskInput}
                                onChangeText={setSubtaskInput}
                                onSubmitEditing={handleAddSubtask}
                            />
                            <TouchableOpacity onPress={handleAddSubtask} style={styles.addButton}>
                                <Ionicons name="add-circle" size={24} color="#667eea" />
                            </TouchableOpacity>
                        </View>
                        {subtasks.length > 0 && (
                            <View style={styles.subtasksContainer}>
                                {subtasks.map((subtask, index) => (
                                    <View key={index} style={styles.subtaskItem}>
                                        <Ionicons name="ellipse-outline" size={16} color="#999" />
                                        <Text style={styles.subtaskText}>{subtask.title}</Text>
                                        <TouchableOpacity onPress={() => handleRemoveSubtask(index)}>
                                            <Ionicons name="close-circle" size={20} color="#ff4757" />
                                        </TouchableOpacity>
                                    </View>
                                ))}
                            </View>
                        )}
                    </View>
                </ScrollView>

                {/* Create Button */}
                <View style={styles.footer}>
                    <TouchableOpacity
                        style={styles.createButton}
                        onPress={handleCreate}
                        disabled={loading}
                    >
                        <LinearGradient
                            colors={['#667eea', '#764ba2']}
                            style={styles.createButtonGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                        >
                            {loading ? (
                                <Text style={styles.createButtonText}>Creating...</Text>
                            ) : (
                                <>
                                    <Ionicons name="checkmark-circle" size={24} color="#fff" />
                                    <Text style={styles.createButtonText}>Create Task</Text>
                                </>
                            )}
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 60,
        paddingBottom: 20,
        paddingHorizontal: 20,
    },
    closeButton: {
        padding: 4,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
    },
    content: {
        flex: 1,
        padding: 20,
    },
    section: {
        marginBottom: 24,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: 12,
    },
    input: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        borderWidth: 1,
        borderColor: '#e0e0e0',
    },
    textArea: {
        height: 100,
        paddingTop: 16,
    },
    priorityContainer: {
        flexDirection: 'row',
        gap: 8,
    },
    priorityButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        borderRadius: 12,
        backgroundColor: '#fff',
        borderWidth: 2,
        borderColor: '#e0e0e0',
        gap: 6,
    },
    priorityText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
    },
    priorityTextActive: {
        color: '#fff',
    },
    categoryContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    categoryButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 12,
        backgroundColor: '#fff',
        borderWidth: 2,
        borderColor: '#e0e0e0',
        gap: 6,
    },
    categoryButtonActive: {
        backgroundColor: '#667eea',
        borderColor: '#667eea',
    },
    categoryText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#667eea',
    },
    categoryTextActive: {
        color: '#fff',
    },
    dateButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: '#e0e0e0',
        gap: 12,
    },
    dateButtonText: {
        flex: 1,
        fontSize: 16,
        color: '#333',
    },
    tagInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    tagInput: {
        flex: 1,
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        borderWidth: 1,
        borderColor: '#e0e0e0',
    },
    addButton: {
        padding: 4,
    },
    tagsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginTop: 12,
    },
    tag: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f0f0ff',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        gap: 6,
    },
    tagText: {
        fontSize: 14,
        color: '#667eea',
        fontWeight: '600',
    },
    subtasksContainer: {
        marginTop: 12,
        gap: 8,
    },
    subtaskItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        padding: 12,
        borderRadius: 8,
        gap: 8,
    },
    subtaskText: {
        flex: 1,
        fontSize: 14,
        color: '#333',
    },
    footer: {
        padding: 20,
        paddingBottom: 40,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#e0e0e0',
    },
    createButton: {
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#667eea',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    createButtonGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 18,
        gap: 8,
    },
    createButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
});
