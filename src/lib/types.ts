export type Message = {
	message_id: string;
	room_id: string;
	sender_id: string;
	content: string;
	created_at: string;
	user_profile: {
		username: string;
		display_name: string | null;
		effective_display_name: string;
	} | null;
};
